import { Agency } from "../../modules/Agency/agency.model.js";
import { User } from "../../modules/user/user.model.js";
import { getOrCreateAgencyForUser } from "../../modules/Agency/agency.service.js";

/**
 * Đảm bảo mỗi user có đúng một Agency (tenant) — dữ liệu nghiệp vụ luôn gắn agencyId.
 */
export const ensureAgenciesForAllUsers = async () => {
  const users = await User.find({}).select("_id name phoneNumber");
  let created = 0;

  for (const user of users) {
    const existing = await Agency.findOne({ owner: user._id, deletedAt: null });
    if (!existing) {
      await getOrCreateAgencyForUser(user, {
        name: `${user.name} - Đại lý`,
        phone: user.phoneNumber ? String(user.phoneNumber) : undefined,
      });
      created++;
    }
  }

  if (created > 0) {
    console.log(`[DataIsolation] Đã tạo ${created} agency cho user chưa có tenant.`);
  }
};
