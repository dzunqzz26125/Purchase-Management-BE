import createError from "../../common/utils/createError.js";
import { Agency } from "./agency.model.js";

const activeFilter = { deletedAt: null };

export const getAgencyByOwner = async (ownerId) => {
  return Agency.findOne({ owner: ownerId, ...activeFilter });
};

export const getOrCreateAgencyForUser = async (user, defaults = {}) => {
  let agency = await getAgencyByOwner(user._id);
  if (agency) return agency;

  agency = await Agency.create({
    owner: user._id,
    name: defaults.name || `${user.name} - Đại lý`,
    phone: defaults.phone,
    address: defaults.address,
  });

  return agency;
};

export const requireAgencyForUser = async (ownerId) => {
  const agency = await getAgencyByOwner(ownerId);
  if (!agency) {
    throw createError(404, "Chưa có thông tin đại lý. Vui lòng thiết lập đại lý trước.");
  }
  return agency;
};
