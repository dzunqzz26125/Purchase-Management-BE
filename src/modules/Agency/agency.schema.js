import z from "zod";

export const agencyCreateSchema = z.object({
  name: z.string().trim().min(2, "Tên đại lý tối thiểu 2 ký tự"),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
});

export const agencyUpdateSchema = agencyCreateSchema.partial();
