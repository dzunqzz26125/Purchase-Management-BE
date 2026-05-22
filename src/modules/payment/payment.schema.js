import z from "zod";
import { objectIdSchema } from "../../common/utils/zodSchemas.js";

export const paymentCreateSchema = z.object({
  partyType: z.enum(["provider", "customer"]),
  partyId: objectIdSchema,
  amount: z.coerce.number().min(0.01),
  method: z.enum(["cash", "transfer"]).default("cash"),
  note: z.string().max(500).optional(),
});
