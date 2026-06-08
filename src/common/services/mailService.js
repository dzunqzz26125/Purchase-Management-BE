import nodemailer from "nodemailer";
import { configenv } from "../configs/configenv.js";

let transporter = null;

const cleanEnv = (value) => (value ?? "").trim().replace(/^["']|["']$/g, "");

const normalizeAppPassword = (pass) => pass.replace(/\s/g, "");

export const getEmailConfig = () => {
  const user = cleanEnv(configenv.EMAIL_USER || configenv.EMAIL_HOST);
  const pass = normalizeAppPassword(cleanEnv(configenv.EMAIL_PASSWORD));
  const fromName = cleanEnv(configenv.EMAIL_FROM_NAME) || "LogiFlow Support";
  const fromEmail = cleanEnv(configenv.EMAIL_FROM) || user;

  return {
    provider: cleanEnv(configenv.EMAIL_PROVIDER).toLowerCase(),
    user,
    pass,
    fromName,
    fromEmail,
    from: `"${fromName}" <${fromEmail}>`,
    host: cleanEnv(configenv.SMTP_HOST) || "smtp.gmail.com",
    port: Number(configenv.SMTP_PORT || 587),
    brevoApiKey: cleanEnv(configenv.BREVO_API_KEY),
    resendApiKey: cleanEnv(configenv.RESEND_API_KEY),
  };
};

const resolveProvider = (cfg) => {
  if (cfg.provider === "brevo" || cfg.provider === "resend") return cfg.provider;
  if (cfg.brevoApiKey) return "brevo";
  if (cfg.resendApiKey) return "resend";
  return "smtp";
};

export const isEmailConfigured = () => {
  const cfg = getEmailConfig();
  const provider = resolveProvider(cfg);
  if (provider === "brevo") return Boolean(cfg.brevoApiKey && cfg.fromEmail);
  if (provider === "resend") return Boolean(cfg.resendApiKey && cfg.fromEmail);
  return Boolean(cfg.user && cfg.pass);
};

const getSmtpTransporter = () => {
  if (transporter) return transporter;

  const cfg = getEmailConfig();
  if (!cfg.user || !cfg.pass) {
    throw new Error("Thiếu EMAIL_USER / EMAIL_PASSWORD trong .env");
  }

  transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: { user: cfg.user, pass: cfg.pass },
  });

  return transporter;
};

const sendViaBrevo = async ({ to, subject, html }) => {
  const cfg = getEmailConfig();
  if (!cfg.brevoApiKey) {
    throw new Error("Thiếu BREVO_API_KEY trong .env");
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": cfg.brevoApiKey,
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: cfg.fromName, email: cfg.fromEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo API ${res.status}: ${body}`);
  }
};

const sendViaResend = async ({ to, subject, html }) => {
  const cfg = getEmailConfig();
  if (!cfg.resendApiKey) {
    throw new Error("Thiếu RESEND_API_KEY trong .env");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: cfg.from,
      to: [to],
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API ${res.status}: ${body}`);
  }
};

const sendMail = async ({ to, subject, html }) => {
  const cfg = getEmailConfig();
  const provider = resolveProvider(cfg);

  if (provider === "brevo") {
    await sendViaBrevo({ to, subject, html });
    return;
  }

  if (provider === "resend") {
    await sendViaResend({ to, subject, html });
    return;
  }

  const transport = getSmtpTransporter();
  await transport.sendMail({
    from: cfg.from,
    to,
    subject,
    html,
  });
};

/** Kiểm tra kết nối SMTP/API khi khởi động server (không chặn boot nếu lỗi). */
export const verifyEmailTransport = async () => {
  if (!isEmailConfigured()) {
    return { ok: false, message: "Email chưa cấu hình — đăng ký bỏ qua xác thực email." };
  }

  const cfg = getEmailConfig();
  const provider = resolveProvider(cfg);

  if (provider === "smtp") {
    const transport = getSmtpTransporter();
    await transport.verify();
    return { ok: true, message: `SMTP ${cfg.host}:${cfg.port} sẵn sàng.` };
  }

  return { ok: true, message: `Email provider: ${provider}` };
};

export const sendVerificationEmail = async (email, token, name) => {
  if (!isEmailConfigured()) {
    throw new Error("Email chưa được cấu hình trên server");
  }

  const verifyUrl = `${configenv.BE_URL}/api/auth/verify?token=${encodeURIComponent(token)}`;
  const displayName = name || "bạn";

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px">
      <h2 style="color:#1a56db">Xác thực tài khoản LogiFlow</h2>
      <p>Xin chào <strong>${displayName}</strong>,</p>
      <p>Cảm ơn bạn đã đăng ký. Vui lòng bấm nút bên dưới để kích hoạt tài khoản:</p>
      <p style="text-align:center;margin:32px 0">
        <a href="${verifyUrl}"
           style="background:#1a56db;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold">
          Kích hoạt tài khoản
        </a>
      </p>
      <p style="color:#666;font-size:13px">Hoặc copy link: <a href="${verifyUrl}">${verifyUrl}</a></p>
      <p style="color:#999;font-size:12px">Nếu bạn không đăng ký, hãy bỏ qua email này.</p>
    </div>
  `;

  await sendMail({
    to: email,
    subject: "Xác thực tài khoản LogiFlow",
    html,
  });
};
