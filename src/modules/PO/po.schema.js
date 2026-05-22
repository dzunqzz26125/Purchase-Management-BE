import z from "zod";
import { objectIdSchema } from "../../common/utils/zodSchemas.js";

const poItemSchema = z.object({
  productId: objectIdSchema,
  qtyOrdered: z.coerce.number().int().min(1),
  costPrice: z.coerce.number().min(0),
});

export const purchaseOrderCreateSchema = z.object({
  batchCode: z.string().trim().min(3).max(50).optional(),
  providerId: objectIdSchema,
  items: z.array(poItemSchema).min(1),
  paidAmount: z.coerce.number().min(0).default(0),
  note: z.string().max(500).optional(),
});

export const purchaseOrderReceiveSchema = z.object({
  items: z
    .array(
      z.object({
        productId: objectIdSchema,
        qtyReceived: z.coerce.number().int().min(0),
      }),
    )
    .min(1),
  paidAmount: z.coerce.number().min(0).optional(),
});

export const purchaseOrderUpdateSchema = z
  .object({
    status: z.enum(["created", "checking", "cancelled"]).optional(),
    note: z.string().max(500).optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one field is required",
  });
