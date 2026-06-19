import mongoose from "mongoose";
import createError from "../../common/utils/createError.js";
import { generateBatchCode } from "../../common/utils/generateCode.js";
import { Product } from "../product/product.model.js";
import { Provider } from "../Provider/provider.model.js";
import { StockHistory } from "../Stock history/stohis.model.js";
import { PurchaseOrder } from "./po.model.js";

const activeFilter = { deletedAt: null };

const calcItems = (items) =>
  items.map((item) => {
    const total = item.qtyOrdered * item.costPrice;
    return {
      productId: item.productId,
      qtyOrdered: item.qtyOrdered,
      qtyReceived: 0,
      costPrice: item.costPrice,
      total,
    };
  });

export const createPurchaseOrder = async (body, userId, agencyId) => {
  const provider = await Provider.findOne({
    _id: body.providerId,
    agencyId,
    ...activeFilter,
  });
  if (!provider) throw createError(404, "Provider not found");

  const productIds = body.items.map((i) => i.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    agencyId,
    ...activeFilter,
  });

  if (products.length !== productIds.length) {
    throw createError(400, "One or more products not found");
  }

  const wrongProvider = products.filter(
    (p) => p.providerId.toString() !== body.providerId.toString(),
  );
  if (wrongProvider.length > 0) {
    throw createError(
      400,
      "Một hoặc nhiều sản phẩm không thuộc nhà cung cấp đã chọn",
    );
  }

  const items = calcItems(body.items);
  const expectedTotal = items.reduce((sum, i) => sum + i.total, 0);
  const paidAmount = body.paidAmount || 0;

  if (paidAmount > expectedTotal) {
    throw createError(400, "paidAmount cannot exceed order total");
  }

  const debtAmount = expectedTotal - paidAmount;

  const po = await PurchaseOrder.create({
    batchCode: (body.batchCode || generateBatchCode()).toUpperCase(),
    providerId: body.providerId,
    items,
    expectedTotal,
    actualTotal: expectedTotal,
    difference: 0,
    paidAmount,
    debtAmount,
    note: body.note,
    createdBy: userId,
    status: "created",
    agencyId,
  });

  if (debtAmount > 0) {
    await Provider.findOneAndUpdate(
      { _id: body.providerId, agencyId },
      { $inc: { debt: debtAmount } },
    );
  }

  return po;
};

export const completePurchaseOrder = async (poId, body, userId, agencyId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const po = await PurchaseOrder.findOne({
      _id: poId,
      agencyId,
      ...activeFilter,
      status: { $in: ["created", "checking"] },
    }).session(session);

    if (!po) throw createError(404, "Purchase order not found or already completed");

    const receiveMap = new Map(
      body.items.map((i) => [i.productId.toString(), i.qtyReceived]),
    );

    let actualTotal = 0;

    for (const item of po.items) {
      const key = item.productId.toString();
      const qtyReceived =
        receiveMap.has(key) ? receiveMap.get(key) : item.qtyOrdered;

      if (qtyReceived > item.qtyOrdered) {
        throw createError(
          400,
          `qtyReceived exceeds qtyOrdered for product ${key}`,
        );
      }

      item.qtyReceived = qtyReceived;
      item.total = qtyReceived * item.costPrice;
      actualTotal += item.total;

      if (qtyReceived <= 0) continue;

      const product = await Product.findOneAndUpdate(
        { _id: item.productId, agencyId, ...activeFilter },
        { $inc: { stock: qtyReceived } },
        { new: true, session },
      );

      if (!product) throw createError(404, "Product not found during receive");

      const before = product.stock - qtyReceived;

      await StockHistory.create(
        [
          {
            productId: item.productId,
            type: "import",
            qty: qtyReceived,
            before,
            after: product.stock,
            referenceType: "purchase",
            referenceId: po._id,
            batchCode: po.batchCode,
            note: `Nhập kho từ PO ${po.batchCode}`,
            createdBy: userId,
            agencyId,
          },
        ],
        { session },
      );
    }

    const paidAmount =
      body.paidAmount !== undefined ? body.paidAmount : po.paidAmount;
    const previousDebtOnPo = po.debtAmount || 0;
    const debtAmount = Math.max(0, actualTotal - paidAmount);
    const debtDelta = debtAmount - previousDebtOnPo;

    if (paidAmount > actualTotal) {
      throw createError(400, "paidAmount cannot exceed actualTotal");
    }

    po.actualTotal = actualTotal;
    po.difference = actualTotal - po.expectedTotal;
    po.paidAmount = paidAmount;
    po.debtAmount = debtAmount;
    po.status = "completed";
    po.checkedBy = userId;
    po.completedAt = new Date();
    await po.save({ session });

    if (debtDelta !== 0) {
      await Provider.findOneAndUpdate(
        { _id: po.providerId, agencyId },
        { $inc: { debt: debtDelta } },
        { session },
      );
    }

    await session.commitTransaction();
    return po;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

export const listPurchaseOrders = async (agencyId, query = {}) => {
  return PurchaseOrder.find({ ...activeFilter, agencyId, ...query })
    .populate("providerId", "name phone email debt")
    .populate("items.productId", "name unit")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });
};

export const getPurchaseOrderById = async (id, agencyId) => {
  const po = await PurchaseOrder.findOne({ _id: id, agencyId, ...activeFilter })
    .populate("providerId", "name phone debt email")
    .populate("items.productId", "name unit")
    .populate("createdBy", "name email");

  if (!po) throw createError(404, "Purchase order not found");
  return po;
};

export const softDeletePurchaseOrder = async (id, userId, agencyId) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const po = await PurchaseOrder.findOne({ _id: id, agencyId, deletedAt: null }).session(session);
    if (!po) throw createError(404, "Purchase order not found");

    if (po.status === "completed") {
      // Revert stock changes
      for (const item of po.items) {
        if (item.qtyReceived > 0) {
          const product = await Product.findOneAndUpdate(
            { _id: item.productId, agencyId },
            { $inc: { stock: -item.qtyReceived } },
            { new: true, session }
          );
          if (product) {
            await StockHistory.create(
              [
                {
                  productId: item.productId,
                  type: "export",
                  qty: item.qtyReceived,
                  before: product.stock + item.qtyReceived,
                  after: product.stock,
                  referenceType: "purchase",
                  referenceId: po._id,
                  batchCode: po.batchCode,
                  note: `Hoàn tác nhập kho do xóa đơn PO ${po.batchCode}`,
                  createdBy: userId,
                  agencyId,
                },
              ],
              { session }
            );
          }
        }
      }

    }

    if (po.debtAmount > 0) {
      await Provider.findOneAndUpdate(
        { _id: po.providerId, agencyId },
        { $inc: { debt: -po.debtAmount } },
        { session },
      );
    }

    po.deletedAt = new Date();
    await po.save({ session });

    await session.commitTransaction();
    return po;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};
