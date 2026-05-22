import z from "zod";
import { ROLES } from "../../common/constants/roles.js";

export const userUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    role: z.enum([ROLES.ADMIN, ROLES.STAFF, ROLES.USER]).optional(),
    address: z.string().max(200).optional(),
    phoneNumber: z.coerce.number().optional(),
    isBlocked: z.boolean().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one field is required",
  });
