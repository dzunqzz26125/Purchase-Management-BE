import z from "zod";

const objectId = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "categoryId không hợp lệ");

const imageSchema = z.object({
  url: z.string().url("URL ảnh không hợp lệ"),
  alt: z.string().optional(),
});

export const productCreateSchema = z.object({
  sku: z.string().trim().min(1, "SKU là bắt buộc").max(50).optional(),
  name: z.string().trim().min(2, "Tên sản phẩm tối thiểu 2 ký tự").max(200),
  categoryId: objectId,
  providerId: objectId.optional(),
  unit: z.string().trim().min(1, "Đơn vị tính là bắt buộc").max(30),
  costPrice: z.coerce.number().min(0, "Giá vốn phải >= 0"),
  sellPrice: z.coerce.number().min(0, "Giá bán phải >= 0"),
  stock: z.coerce.number().int().min(0, "Tồn kho phải >= 0"),
  minStock: z.coerce.number().int().min(0).optional(),
  images: z.array(imageSchema).optional(),
});

export const productUpdateSchema = productCreateSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, {
    message: "Cần ít nhất một trường để cập nhật",
  });
