import createError from "../utils/createError.js";
import { getOrCreateAgencyForUser } from "../../modules/Agency/agency.service.js";

const resolveAgency = async (req, res, next) => {
  try {
    const agency = await getOrCreateAgencyForUser(req.user);
    req.agency = agency;
    next();
  } catch (error) {
    next(createError(500, "Không thể tải thông tin đại lý"));
  }
};

export default resolveAgency;
