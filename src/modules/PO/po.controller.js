import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import { PurchaseOrder } from "./po.model.js";
import * as poService from "./po.service.js";

const activeFilter = { deletedAt: null };

export const createPurchaseOrder = handleAsync(async (req, res) => {
  const purchaseOrder = await poService.createPurchaseOrder(
    req.body,
    req.user._id,
  );
  res
    .status(201)
    .json(
      createResponse(true, 201, "Tạo đơn nhập thành công", purchaseOrder),
    );
});

export const getPurchaseOrders = handleAsync(async (req, res) => {
  const purchaseOrders = await poService.listPurchaseOrders();
  res
    .status(200)
    .json(
      createResponse(
        true,
        200,
        "Lấy danh sách đơn nhập thành công",
        purchaseOrders,
      ),
    );
});

export const getPurchaseOrderDetail = handleAsync(async (req, res) => {
  const purchaseOrder = await poService.getPurchaseOrderById(req.params.id);
  res
    .status(200)
    .json(
      createResponse(
        true,
        200,
        "Lấy chi tiết đơn nhập thành công",
        purchaseOrder,
      ),
    );
});

export const updatePurchaseOrder = handleAsync(async (req, res) => {
  const purchaseOrder = await PurchaseOrder.findOneAndUpdate(
    { _id: req.params.id, ...activeFilter, status: { $ne: "completed" } },
    req.body,
    { new: true, runValidators: true },
  );

  if (!purchaseOrder) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy đơn nhập"));
  }

  res
    .status(200)
    .json(
      createResponse(true, 200, "Cập nhật đơn nhập thành công", purchaseOrder),
    );
});

export const completePurchaseOrder = handleAsync(async (req, res) => {
  const purchaseOrder = await poService.completePurchaseOrder(
    req.params.id,
    req.body,
    req.user._id,
  );
  res
    .status(200)
    .json(
      createResponse(true, 200, "Nhập kho thành công", purchaseOrder),
    );
});

export const softDeletePurchaseOrder = handleAsync(async (req, res) => {
  const purchaseOrder = await PurchaseOrder.findOneAndUpdate(
    { _id: req.params.id, ...activeFilter },
    { deletedAt: new Date() },
    { new: true },
  );

  if (!purchaseOrder) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy đơn nhập"));
  }

  res
    .status(200)
    .json(createResponse(true, 200, "Xóa đơn nhập thành công", purchaseOrder));
});

export const restorePurchaseOrder = handleAsync(async (req, res) => {
  const purchaseOrder = await PurchaseOrder.findOneAndUpdate(
    { _id: req.params.id, deletedAt: { $ne: null } },
    { deletedAt: null },
    { new: true },
  );

  if (!purchaseOrder) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy đơn nhập đã xóa"));
  }

  res
    .status(200)
    .json(
      createResponse(true, 200, "Khôi phục đơn nhập thành công", purchaseOrder),
    );
});
