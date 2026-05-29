import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import { Product } from "./product.model.js";
import { Category } from "../category/category.model.js";
import { Provider } from "../Provider/provider.model.js";
import { generateSKU } from "../../common/utils/generateCode.js";

const populateCategory = { path: "categoryId", select: "name" };
const populateProvider = { path: "providerId", select: "name" };

export const createProduct = handleAsync(async (req, res) => {
  req.body.agencyId = req.agency._id;

  if (!req.body.sku) {
    req.body.sku = generateSKU();
  }

  if (!req.body.providerId && req.body.categoryId) {
    const category = await Category.findOne({
      _id: req.body.categoryId,
      agencyId: req.agency._id,
    });
    if (category) {
      req.body.providerId = category.providerId;
    }
  }

  const product = await Product.create(req.body);
  const populated = await Product.findById(product._id)
    .populate(populateCategory)
    .populate(populateProvider);

  res
    .status(201)
    .json(createResponse(true, 201, "Tạo sản phẩm thành công", populated));
});

export const getProducts = handleAsync(async (req, res) => {
  const baseFilter =
    req.query.includeDeleted === "true"
      ? { agencyId: req.agency._id }
      : { deletedAt: null, agencyId: req.agency._id };
  const filter = { ...baseFilter };

  if (req.query.providerId) {
    filter.providerId = req.query.providerId;
  }
  if (req.query.categoryId) {
    filter.categoryId = req.query.categoryId;
  }

  const products = await Product.find(filter)
    .populate(populateCategory)
    .populate(populateProvider)
    .sort({ createdAt: -1 });

  res
    .status(200)
    .json(
      createResponse(true, 200, "Lấy danh sách sản phẩm thành công", products),
    );
});

export const getProductDetail = handleAsync(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.id,
    deletedAt: null,
    agencyId: req.agency._id,
  })
    .populate(populateCategory)
    .populate(populateProvider);

  if (!product) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy sản phẩm"));
  }

  res
    .status(200)
    .json(
      createResponse(true, 200, "Lấy chi tiết sản phẩm thành công", product),
    );
});

export const updateProduct = handleAsync(async (req, res) => {
  if (req.body.categoryId) {
    const category = await Category.findOne({
      _id: req.body.categoryId,
      agencyId: req.agency._id,
    });
    if (category) {
      req.body.providerId = category.providerId;
    }
  }
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, deletedAt: null, agencyId: req.agency._id },
    req.body,
    { new: true, runValidators: true },
  )
    .populate(populateCategory)
    .populate(populateProvider);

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
    { _id: req.params.id, deletedAt: null, agencyId: req.agency._id },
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
    { _id: req.params.id, deletedAt: { $ne: null }, agencyId: req.agency._id },
    { deletedAt: null },
    { new: true },
  )
    .populate(populateCategory)
    .populate(populateProvider);

  if (!product) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy sản phẩm đã xóa"));
  }

  res
    .status(200)
    .json(createResponse(true, 200, "Khôi phục sản phẩm thành công", product));
});
