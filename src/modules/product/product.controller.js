import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import { Product } from "./product.model.js";

const activeFilter = { deletedAt: null };

const populateCategory = { path: "categoryId", select: "name" };

export const createProduct = handleAsync(async (req, res) => {
  const product = await Product.create(req.body);
  const populated = await Product.findById(product._id).populate(populateCategory);

  res
    .status(201)
    .json(createResponse(true, 201, "Tạo sản phẩm thành công", populated));
});

export const getProducts = handleAsync(async (req, res) => {
  const filter =
    req.query.includeDeleted === "true" ? {} : activeFilter;

  const products = await Product.find(filter)
    .populate(populateCategory)
    .sort({ createdAt: -1 });

  res
    .status(200)
    .json(createResponse(true, 200, "Lấy danh sách sản phẩm thành công", products));
});

export const getProductDetail = handleAsync(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    ...activeFilter,
  }).populate(populateCategory);

  if (!product) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy sản phẩm"));
  }

  res
    .status(200)
    .json(createResponse(true, 200, "Lấy chi tiết sản phẩm thành công", product));
});

export const updateProduct = handleAsync(async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, ...activeFilter },
    req.body,
    { new: true, runValidators: true },
  ).populate(populateCategory);

  if (!product) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy sản phẩm"));
  }

  res
    .status(200)
    .json(createResponse(true, 200, "Cập nhật sản phẩm thành công", product));
});

export const softDeleteProduct = handleAsync(async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, ...activeFilter },
    { deletedAt: new Date() },
    { new: true },
  );

  if (!product) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy sản phẩm"));
  }

  res
    .status(200)
    .json(createResponse(true, 200, "Xóa sản phẩm thành công", product));
});

export const restoreProduct = handleAsync(async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, deletedAt: { $ne: null } },
    { deletedAt: null },
    { new: true },
  ).populate(populateCategory);

  if (!product) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy sản phẩm đã xóa"));
  }

  res
    .status(200)
    .json(createResponse(true, 200, "Khôi phục sản phẩm thành công", product));
});
