import mongoose from "mongoose";
import createError from "../../common/utils/createError.js";
import { generateOrderCode } from "../../common/utils/generateCode.js";
import { Customer } from "../customer/customer.model.js";
import { Product } from "../product/product.model.js";
import { StockHistory } from "../Stock history/stohis.model.js";
import { SalesOrder } from "./so.model.js";

const activeFilter = { deletedAt: null };

const paymentStatusFromAmounts = (grandTotal, paidAmount) => {
  if (paidAmount <= 0) return "unpaid";
  if (paidAmount >= grandTotal) return "paid";
  return "partial";
};

export const createSalesOrder = async (body, userId, agencyId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let customerName = body.customerName;
    let customerPhone = body.customerPhone;
    let customerId = body.customerId || null;

    // Auto-create or find customer if customerName and customerPhone are entered manually
    if (!customerId && customerName && customerPhone) {
      let customer = await Customer.findOne({
        phone: customerPhone.trim(),
        agencyId,
        deletedAt: null,
      }).session(session);

      if (!customer) {
        const [newCustomer] = await Customer.create(
          [
            {
              name: customerName.trim(),
              phone: customerPhone.trim(),
              agencyId,
              debt: 0,
            },
          ],
          { session },
        );
        customer = newCustomer;
      }

      customerId = customer._id;
      customerName = customer.name;
      customerPhone = customer.phone;
    } else if (customerId) {
      const customer = await Customer.findOne({
        _id: customerId,
        agencyId,
        ...activeFilter,
      }).session(session);
      if (!customer) throw createError(404, "Customer not found");
      customerName = customer.name;
      customerPhone = customer.phone;
    }

    const items = body.items.map((item) => ({
      productId: item.productId,
      qty: item.qty,
      price: item.price,
      total: item.qty * item.price,
    }));

    const grandTotal = items.reduce((sum, i) => sum + i.total, 0);
    const paidAmount = body.paidAmount || 0;

    if (paidAmount > grandTotal) {
      throw createError(400, "paidAmount cannot exceed grandTotal");
    }

    const debtAmount = grandTotal - paidAmount;

    const orderId = new mongoose.Types.ObjectId();

    for (const item of items) {
      const product = await Product.findOne({
        _id: item.productId,
        agencyId,
        ...activeFilter,
      }).session(session);

      if (!product) throw createError(404, "Product not found");

      if (product.stock < item.qty) {
        throw createError(
          400,
          `Insufficient stock for ${product.name} (available: ${product.stock})`,
        );
      }

      const before = product.stock;
      product.stock -= item.qty;
      await product.save({ session });

      await StockHistory.create(
        [
          {
            productId: item.productId,
            type: "export",
            qty: item.qty,
            before,
            after: product.stock,
            referenceType: "sale",
            referenceId: orderId,
            note: `Xuất kho đơn bán`,
            createdBy: userId,
            agencyId,
          },
        ],
        { session },
      );
    }

    const [salesOrder] = await SalesOrder.create(
      [
        {
          _id: orderId,
          orderCode: (body.orderCode || generateOrderCode()).toUpperCase(),
          customerId,
          customerName,
          customerPhone,
          items,
          grandTotal,
          paidAmount,
          debtAmount,
          paymentMethod: body.paymentMethod,
          paymentStatus: paymentStatusFromAmounts(grandTotal, paidAmount),
          status: "completed",
          note: body.note,
          createdBy: userId,
          agencyId,
        },
      ],
      { session },
    );

    if (customerId && debtAmount > 0) {
      await Customer.findOneAndUpdate(
        { _id: customerId, agencyId },
        { $inc: { debt: debtAmount } },
        { session },
      );
    }

    await session.commitTransaction();
    return salesOrder;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

export const listSalesOrders = async (agencyId) => {
  return SalesOrder.find({ ...activeFilter, agencyId })
    .populate("customerId", "name phone debt")
    .populate("items.productId", "name sku stock")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });
};

export const getSalesOrderById = async (id, agencyId) => {
  const order = await SalesOrder.findOne({
    _id: id,
    agencyId,
    ...activeFilter,
  })
    .populate("customerId", "name phone debt")
    .populate("items.productId", "name sku stock unit")
    .populate("createdBy", "name email");

  if (!order) throw createError(404, "Sales order not found");
  return order;
};

export const softDeleteSalesOrder = async (id, userId, agencyId) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const so = await SalesOrder.findOne({
      _id: id,
      agencyId,
      deletedAt: null,
    }).session(session);
    if (!so) throw createError(404, "Sales order not found");

    if (so.status === "completed") {
      for (const item of so.items) {
        if (item.qty > 0) {
          const product = await Product.findOneAndUpdate(
            { _id: item.productId, agencyId },
            { $inc: { stock: item.qty } },
            { new: true, session },
          );
          if (product) {
            await StockHistory.create(
              [
                {
                  productId: item.productId,
                  type: "import",
                  qty: item.qty,
                  before: product.stock - item.qty,
                  after: product.stock,
                  referenceType: "sale",
                  referenceId: so._id,
                  note: `Hoàn tác xuất kho do xóa đơn SO ${so.orderCode}`,
                  createdBy: userId,
                  agencyId,
                },
              ],
              { session },
            );
          }
        }
      }

      if (so.customerId && so.debtAmount > 0) {
        await Customer.findOneAndUpdate(
          { _id: so.customerId, agencyId },
          { $inc: { debt: -so.debtAmount } },
          { session },
        );
      }
    }

    so.deletedAt = new Date();
    await so.save({ session });

    await session.commitTransaction();
    return so;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};
