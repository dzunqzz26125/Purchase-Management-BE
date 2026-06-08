import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import { Customer } from "./customer.model.js";

const activeFilter = (agencyId) => ({ deletedAt: null, agencyId });

export const createCustomer = handleAsync(async (req, res) => {
  req.body.agencyId = req.agency._id;
  const customer = await Customer.create(req.body);
  res
    .status(201)
    .json(createResponse(true, 201, "Tạo khách hàng thành công", customer));
});

export const getCustomers = handleAsync(async (req, res) => {
  const customers = await Customer.find(activeFilter(req.agency._id)).sort({
    createdAt: -1,
  });
  res
    .status(200)
    .json(
      createResponse(
        true,
        200,
        "Lấy danh sách khách hàng thành công",
        customers,
      ),
    );
});

export const getCustomerDetail = handleAsync(async (req, res) => {
  const customer = await Customer.findOne({
    _id: req.params.id,
    ...activeFilter(req.agency._id),
  });
  if (!customer) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy khách hàng"));
  }
  res
    .status(200)
    .json(
      createResponse(true, 200, "Lấy chi tiết khách hàng thành công", customer),
    );
});

export const updateCustomer = handleAsync(async (req, res) => {
  const customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, ...activeFilter(req.agency._id) },
    req.body,
    { new: true, runValidators: true },
  );
  if (!customer) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy khách hàng"));
  }
  res
    .status(200)
    .json(
      createResponse(true, 200, "Cập nhật khách hàng thành công", customer),
    );
});

export const softDeleteCustomer = handleAsync(async (req, res) => {
  const customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, ...activeFilter(req.agency._id) },
    { deletedAt: new Date() },
    { new: true },
  );
  if (!customer) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy khách hàng"));
  }
  res
    .status(200)
    .json(createResponse(true, 200, "Xóa khách hàng thành công", customer));
});
