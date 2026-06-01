import {
  getEmailConfig,
  verifyMailConnection,
} from "../src/common/services/mailService.js";

const { user, pass } = getEmailConfig();

console.log("=== Kiểm tra cấu hình email ===\n");
console.log("EMAIL_USER:", user || "(trống)");
console.log("EMAIL_PASSWORD length:", pass.length, "ký tự");

if (!user || !pass) {
  console.error("\n❌ Thiếu EMAIL_USER hoặc EMAIL_PASSWORD trong .env");
  process.exit(1);
}

if (pass.length !== 16) {
  console.warn(
    `\n⚠️  Gmail App Password phải đúng 16 ký tự (hiện tại: ${pass.length}).`,
  );
  console.warn(
    "   Bạn đang dùng mật khẩu đăng nhập Gmail thường — Gmail KHÔNG chấp nhận loại này.",
  );
  console.warn("\n   Cách tạo App Password:");
  console.warn("   1. https://myaccount.google.com/security");
  console.warn("   2. Bật 'Xác minh 2 bước'");
  console.warn("   3. https://myaccount.google.com/apppasswords");
  console.warn("   4. Chọn Mail → thiết bị → Copy mật khẩu 16 ký tự");
  console.warn("   5. Dán vào .env: EMAIL_PASSWORD=abcdefghijklmnop\n");
}

console.log("Đang kết nối SMTP (smtp.gmail.com:587)...\n");

try {
  await verifyMailConnection();
  console.log("✅ SMTP verify: OK — email sẽ gửi được.");
} catch (error) {
  console.error("❌ SMTP verify: FAILED");
  console.error(error.message);

  if (error.message.includes("535") || error.message.includes("BadCredentials")) {
    console.error("\n→ Gmail từ chối đăng nhập. Hãy thay EMAIL_PASSWORD bằng App Password 16 ký tự.");
    console.error("→ KHÔNG dùng mật khẩu bạn đăng nhập Gmail hàng ngày.");
    console.error("→ Tạo tại: https://myaccount.google.com/apppasswords\n");
  }

  process.exit(1);
}
