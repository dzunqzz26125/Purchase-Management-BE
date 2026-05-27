import nodemailer from "nodemailer";
import { configenv } from "../configs/configenv.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: configenv.EMAIL_HOST,
    pass: configenv.EMAIL_PASSWORD,
  },
});

export const sendVerificationEmail = async (email, name, token) => {
  const verifyUrl = `${configenv.FE_PORT || "http://localhost:3000"}/api/auth/verify?token=${token}`;

  const mailOptions = {
    from: `"LogiFlow Support" <${configenv.EMAIL_HOST}>`,
    to: email,
    subject: "Xác thực tài khoản LogiFlow của bạn",
    html: `
      <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #f8fafc;">
        <div style="background-color: #ffffff; border-radius: 24px; padding: 40px; box-shadow: 0 10px 30px -5px rgba(30, 58, 138, 0.05); border: 1px solid #e2e8f0;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1e3a8a; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">Logi<span style="color: #3b82f6;">Flow</span></h1>
            <p style="color: #64748b; margin: 5px 0 0 0; font-size: 14px;">Hệ thống Quản lý mua hàng cao cấp</p>
          </div>
          
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin-bottom: 30px;" />
          
          <h2 style="color: #0f172a; margin-top: 0; font-size: 20px; font-weight: 700;">Chào ${name},</h2>
          
          <p style="color: #334155; line-height: 1.6; font-size: 15px;">
            Cảm ơn bạn đã đăng ký tài khoản tại <strong>LogiFlow</strong>. Để kích hoạt tài khoản và bắt đầu quản lý danh mục hàng hóa, nhà cung cấp cũng như các đơn nhập/xuất kho của riêng bạn, vui lòng click vào nút xác nhận bên dưới:
          </p>
          
          <div style="text-align: center; margin: 35px 0;">
            <a href="${verifyUrl}" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 32px; font-weight: 600; font-size: 15px; border-radius: 12px; display: inline-block; transition: background-color 0.2s; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);">
              Xác nhận Email & Kích hoạt
            </a>
          </div>
          
          <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin-bottom: 0;">
            Nếu nút ở trên không hoạt động, bạn có thể copy và dán đường dẫn dưới đây vào trình duyệt của mình:
            <br />
            <a href="${verifyUrl}" style="color: #2563eb; word-break: break-all;">${verifyUrl}</a>
          </p>
          
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;" />
          
          <div style="text-align: center; color: #94a3b8; font-size: 12px;">
            <p style="margin: 0 0 5px 0;">Email này được gửi tự động, vui lòng không phản hồi trực tiếp.</p>
            <p style="margin: 0;">&copy; 2026 LogiFlow. All rights reserved.</p>
          </div>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Verification email sent successfully to ${email}`);
  } catch (error) {
    console.error("Failed to send verification email:", error.message);
    // Do not throw so registration doesn't fail, but let's log it.
  }
};
