import z from "zod";

export const customerCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .regex(/^[0-9]{9,12}$/)
    .optional(),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().max(200).optional(),
  debt: z.coerce.number().min(0).optional(),
  note: z.string().max(500).optional(),
});

export const customerUpdateSchema = customerCreateSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one field is required",
  });
