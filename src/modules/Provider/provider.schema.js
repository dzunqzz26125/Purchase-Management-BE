import z from "zod";

export const providerCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9]{9,12}$/, "Phone must be 9-12 digits")
    .optional()
    .or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().trim().max(200).optional(),
  note: z.string().trim().max(200).optional(),
  debt: z.coerce.number().min(0).optional(),
});

export const providerUpdateSchema = providerCreateSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one field is required",
  });
