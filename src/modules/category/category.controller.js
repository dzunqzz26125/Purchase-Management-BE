import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import { Category } from "./category.model.js";
import { Provider } from "../Provider/provider.model.js";

const activeFilter = (agencyId) => ({ deletedAt: null, agencyId });

export const createCategory = handleAsync(async (req, res) => {
  const provider = await Provider.findOne({
    _id: req.body.providerId,
    deletedAt: null,
    agencyId: req.agency._id,
  });
  if (!provider) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Không tìm thấy nhà cung cấp"));
  }

  const category = await Category.create({
    ...req.body,
    agencyId: req.agency._id,
  });
  const populated = await Category.findById(category._id).populate(
    "providerId",
    "name phone",
  );
  res
    .status(201)
    .json(
      createResponse(true, 201, "Category created successfully", populated),
    );
});
export const getCategories = handleAsync(async (req, res) => {
  const categories = await Category.find(activeFilter(req.agency._id)).populate(
    "providerId",
    "name phone",
  );
  res
    .status(200)
    .json(
      createResponse(
        true,
        200,
        "Categories retrieved successfully",
        categories,
      ),
    );
});

export const getCategoryDetail = handleAsync(async (req, res) => {
  const category = await Category.findOne({
    _id: req.params.id,
    deletedAt: null,
    agencyId: req.agency._id,
  }).populate("providerId", "name phone");
  if (!category) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Category not found"));
  }
  res
    .status(200)
    .json(
      createResponse(true, 200, "Category retrieved successfully", category),
    );
});

export const updateCategory = handleAsync(async (req, res) => {
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, deletedAt: null, agencyId: req.agency._id },
    req.body,
    { new: true },
  ).populate("providerId", "name phone");
  res
    .status(200)
    .json(createResponse(true, 200, "Category updated successfully", category));
});

export const deleteCategory = handleAsync(async (req, res) => {
  await Category.findOneAndDelete({ _id: req.params.id, agencyId: req.agency._id });
  res
    .status(200)
    .json(createResponse(true, 200, "Category deleted successfully"));
});

export const softDeleteCategory = handleAsync(async (req, res) => {
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, agencyId: req.agency._id },
    { deletedAt: new Date() },
    { new: true },
  );
  res
    .status(200)
    .json(
      createResponse(true, 200, "Category soft deleted successfully", category),
    );
});

export const restoreCategory = handleAsync(async (req, res) => {
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, agencyId: req.agency._id },
    { deletedAt: null },
    { new: true },
  );
  res
    .status(200)
    .json(
      createResponse(true, 200, "Category restored successfully", category),
    );
});
