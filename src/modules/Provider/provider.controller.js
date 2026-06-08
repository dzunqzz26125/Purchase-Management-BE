import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import { Provider } from "./provider.model.js";

export const createProvider = handleAsync(async (req, res) => {
  req.body.agencyId = req.agency._id;
  const provider = await Provider.create(req.body);
  res
    .status(201)
    .json(createResponse(true, 201, "Provider created successfully", provider));
});

export const getProviders = handleAsync(async (req, res) => {
  const filter =
    req.query.includeDeleted === "true"
      ? { agencyId: req.agency._id }
      : { deletedAt: null, agencyId: req.agency._id };
  const providers = await Provider.find(filter).sort({ createdAt: -1 });
  res
    .status(200)
    .json(
      createResponse(true, 200, "Lấy danh sách nhà cung cấp thành công", providers),
    );
});

export const getProviderDetail = handleAsync(async (req, res) => {
  const provider = await Provider.findOne({
    _id: req.params.id,
    deletedAt: null,
    agencyId: req.agency._id,
  });
  if (!provider) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Provider not found"));
  }
  res
    .status(200)
    .json(
      createResponse(true, 200, "Provider retrieved successfully", provider),
    );
});

export const updateProvider = handleAsync(async (req, res) => {
  const updates = {};
  const fields = ["name", "phone", "email", "address", "note", "debt"];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Không có dữ liệu để cập nhật",
    });
  }

  const provider = await Provider.findOneAndUpdate(
    { _id: req.params.id, deletedAt: null, agencyId: req.agency._id },
    { $set: updates },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!provider) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Provider not found"));
  }

  res
    .status(200)
    .json(createResponse(true, 200, "Provider updated successfully", provider));
});

export const softDeleteProvider = handleAsync(async (req, res) => {
  const provider = await Provider.findOneAndUpdate(
    { _id: req.params.id, deletedAt: null, agencyId: req.agency._id },
    { deletedAt: new Date() },
    { new: true },
  );

  if (!provider) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Provider not found"));
  }

  res
    .status(200)
    .json(
      createResponse(true, 200, "Provider soft deleted successfully", provider),
    );
});

export const restoreProvider = handleAsync(async (req, res) => {
  const provider = await Provider.findOneAndUpdate(
    { _id: req.params.id, deletedAt: { $ne: null }, agencyId: req.agency._id },
    { deletedAt: null },
    { new: true },
  );

  if (!provider) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Provider not found"));
  }

  res
    .status(200)
    .json(
      createResponse(true, 200, "Provider restored successfully", provider),
    );
});
