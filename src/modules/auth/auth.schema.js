import z from "zod";

export const registerAuthSchema = z.object({
  name: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự"),
  email: z.string().trim().toLowerCase().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
  phoneNumber: z.string().trim().optional(),
});

export const loginAuthSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email không hợp lệ"),
});
