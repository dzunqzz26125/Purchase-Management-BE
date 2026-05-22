import z from "zod";
import { objectIdSchema } from "../../common/utils/zodSchemas.js";

const soItemSchema = z.object({
  productId: objectIdSchema,
  qty: z.coerce.number().int().min(1),
  price: z.coerce.number().min(0),
});

export const salesOrderCreateSchema = z
  .object({
    orderCode: z.string().trim().min(3).max(50).optional(),
    customerId: objectIdSchema.optional(),
    customerName: z.string().trim().max(100).optional(),
    customerPhone: z
      .string()
      .regex(/^[0-9]{9,12}$/)
      .optional(),
    items: z.array(soItemSchema).min(1),
    paymentMethod: z.enum(["cash", "transfer"]),
    paidAmount: z.coerce.number().min(0).default(0),
    note: z.string().max(500).optional(),
  })
  .refine(
    (data) => data.customerId || (data.customerName && data.customerPhone),
    { message: "customerId or customerName+customerPhone required" },
  )
  .refine((data) => {
    const ids = data.items.map((i) => i.productId);
    return new Set(ids).size === ids.length;
  }, { message: "Duplicate product in items" });

export const salesOrderUpdateSchema = z
  .object({
    status: z.enum(["draft", "cancelled"]).optional(),
    note: z.string().max(500).optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one field is required",
  });
