import nodemailer from "nodemailer";
import { configenv } from "../configs/configenv.js";

let transporter = null;

const cleanEnv = (value) =>
  (value ?? "").trim().replace(/^["']|["']$/g, "");

/** Gmail App Password: 16 ký tự, có thể có dấu cách khi copy */
const normalizeAppPassword = (pass) => pass.replace(/\s/g, "");

export const getEmailConfig = () => {
  const user = cleanEnv(configenv.EMAIL_USER || configenv.EMAIL_HOST);
  const pass = normalizeAppPassword(cleanEnv(configenv.EMAIL_PASSWORD));
  const from =
    cleanEnv(configenv.EMAIL_FROM) || `"LogiFlow Support" <${user}>`;

  return {
    user,
    pass,
    from,
    host: cleanEnv(configenv.SMTP_HOST) || "smtp.gmail.com",
    port: Number(configenv.SMTP_PORT || 587),
  };
};

export const isEmailConfigured = () => {
  const { user, pass } = getEmailConfig();
  return Boolean(user && pass);
};

const getTransporter = () => {
  const { user, pass, host, port } = getEmailConfig();

  if (!user || !pass) {
    throw new Error(
      "Thiếu EMAIL_USER (hoặc EMAIL_HOST) và EMAIL_PASSWORD trong file .env",
    );
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      tls: { minVersion: "TLSv1.2" },
    });
  }

  return transporter;
};

export const verifyMailConnection = async () => {
  if (!isEmailConfigured()) {
    throw new Error("Email chưa được cấu hình trong .env");
  }
  await getTransporter().verify();
};

export const sendVerificationEmail = async (email, name, token) => {
  const { from } = getEmailConfig();
  const verifyUrl = `${configenv.BE_URL}/api/auth/verify?token=${token}`;

  const mailOptions = {
    from,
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
            Cảm ơn bạn đã đăng ký tài khoản tại <strong>LogiFlow</strong>. Nhấn nút bên dưới để kích hoạt tài khoản:
          </p>
          <div style="text-align: center; margin: 35px 0;">
            <a href="${verifyUrl}" style="background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 14px 32px; font-weight: 600; font-size: 15px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);">
              Xác nhận Email & Kích hoạt
            </a>
          </div>
          <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin-bottom: 0;">
            Nếu nút không hoạt động, copy link sau vào trình duyệt:<br />
            <a href="${verifyUrl}" style="color: #2563eb; word-break: break-all;">${verifyUrl}</a>
          </p>
        </div>
      </div>
    `,
  };

  const info = await getTransporter().sendMail(mailOptions);
  console.log(`[Mail] Verification email sent to ${email} (${info.messageId})`);
  return info;
};
