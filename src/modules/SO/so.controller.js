import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import { SalesOrder } from "./so.model.js";
import * as soService from "./so.service.js";

const activeFilter = { deletedAt: null };

export const createSalesOrder = handleAsync(async (req, res) => {
  const salesOrder = await soService.createSalesOrder(req.body, req.user._id);
  res
    .status(201)
    .json(createResponse(true, 201, "Tạo đơn bán thành công", salesOrder));
});

export const getSalesOrders = handleAsync(async (req, res) => {
  const salesOrders = await soService.listSalesOrders();
  res
    .status(200)
    .json(
      createResponse(true, 200, "Lấy danh sách đơn bán thành công", salesOrders),
    );
});

export const getSalesOrderDetail = handleAsync(async (req, res) => {
  const salesOrder = await soService.getSalesOrderById(req.params.id);
  res
    .status(200)
    .json(
      createResponse(true, 200, "Lấy chi tiết đơn bán thành công", salesOrder),
    );
});

export const updateSalesOrder = handleAsync(async (req, res) => {
  const salesOrder = await SalesOrder.findOneAndUpdate(
    { _id: req.params.id, ...activeFilter, status: { $in: ["draft"] } },
    req.body,
    { new: true, runValidators: true },
  );

  if (!salesOrder) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy đơn bán"));
  }

  res
    .status(200)
    .json(
      createResponse(true, 200, "Cập nhật đơn bán thành công", salesOrder),
    );
});

export const softDeleteSalesOrder = handleAsync(async (req, res) => {
  const salesOrder = await SalesOrder.findOneAndUpdate(
    { _id: req.params.id, ...activeFilter },
    { deletedAt: new Date() },
    { new: true },
  );

  if (!salesOrder) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy đơn bán"));
  }

  res
    .status(200)
    .json(createResponse(true, 200, "Xóa đơn bán thành công", salesOrder));
});

export const restoreSalesOrder = handleAsync(async (req, res) => {
  const salesOrder = await SalesOrder.findOneAndUpdate(
    { _id: req.params.id, deletedAt: { $ne: null } },
    { deletedAt: null },
    { new: true },
  );

  if (!salesOrder) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy đơn bán đã xóa"));
  }

  res
    .status(200)
    .json(
      createResponse(true, 200, "Khôi phục đơn bán thành công", salesOrder),
    );
});
