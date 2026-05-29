import createResponse from "../../common/utils/createResponse.js";
import handleAsync from "../../common/utils/handleAsync.js";
import createError from "../../common/utils/createError.js";
import { Agency } from "./agency.model.js";
import { getAgencyByOwner, getOrCreateAgencyForUser } from "./agency.service.js";

export const getMyAgency = handleAsync(async (req, res) => {
  const agency = await getAgencyByOwner(req.user._id);
  if (!agency) {
    return res
      .status(404)
      .json(createResponse(false, 404, "Chưa có thông tin đại lý"));
  }
  res
    .status(200)
    .json(createResponse(true, 200, "Lấy thông tin đại lý thành công", agency));
});

export const createMyAgency = handleAsync(async (req, res, next) => {
  const existing = await getAgencyByOwner(req.user._id);
  if (existing) {
    return next(createError(400, "Bạn đã có đại lý. Vui lòng cập nhật thông tin."));
  }

  const agency = await Agency.create({
    ...req.body,
    owner: req.user._id,
  });

  res
    .status(201)
    .json(createResponse(true, 201, "Tạo đại lý thành công", agency));
});

export const updateMyAgency = handleAsync(async (req, res, next) => {
  let agency = await getAgencyByOwner(req.user._id);

  if (!agency) {
    agency = await getOrCreateAgencyForUser(req.user, req.body);
    return res
      .status(200)
      .json(createResponse(true, 200, "Tạo đại lý thành công", agency));
  }

  Object.assign(agency, req.body);
  await agency.save();

  res
    .status(200)
    .json(createResponse(true, 200, "Cập nhật đại lý thành công", agency));
});
