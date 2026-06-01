import jwt from "jsonwebtoken";
import handleAsync from "../../common/utils/handleAsync.js";
import { User } from "../user/user.model.js";
import createError from "../../common/utils/createError.js";
import crypto from "crypto";
import { sendVerificationEmail, isEmailConfigured } from "../../common/services/mailService.js";
import { configenv } from "../../common/configs/configenv.js";
import { getOrCreateAgencyForUser } from "../Agency/agency.service.js";
import { Agency } from "../Agency/agency.model.js";

const mapEmailSendError = (error) => {
  const msg = error?.message || "";
  const code = error?.code || "";
  const responseCode = error?.responseCode;
  if (
    msg.includes("535") ||
    msg.includes("BadCredentials") ||
    msg.includes("Invalid login") ||
    code === "EAUTH" ||
    responseCode === 535
  ) {
    return "Không gửi được email xác thực: Gmail từ chối đăng nhập SMTP. Bạn cần dùng Gmail App Password (16 ký tự), không phải mật khẩu đăng nhập Gmail. Tạo tại Google Account → Bảo mật → Xác minh 2 bước → Mật khẩu ứng dụng.";
  }
  if (
    code === "ECONNECTION" ||
    code === "ETIMEDOUT" ||
    code === "ESOCKET" ||
    code === "EHOSTUNREACH" ||
    code === "ENOTFOUND"
  ) {
    return "Không gửi được email xác thực: Server không kết nối được SMTP (timeout/blocked). Nếu bạn deploy trên Render, hãy thử SMTP_PORT=465 (SSL) hoặc dùng dịch vụ email qua HTTP (SendGrid/Mailgun/Brevo).";
  }
  if (msg.includes("Thiếu EMAIL")) {
    return "Email chưa được cấu hình trên server (EMAIL_USER / EMAIL_PASSWORD trong .env).";
  }
  return "Không gửi được email xác thực. Vui lòng kiểm tra cấu hình SMTP và thử lại.";
};

const rollbackRegistration = async (userId) => {
  await Promise.all([
    User.findByIdAndDelete(userId),
    Agency.deleteOne({ owner: userId }),
  ]);
};

export const registerAuth = handleAsync(async (req, res) => {
  const { email, password, name, phoneNumber } = req.body;

  if (!isEmailConfigured()) {
    return res.status(503).json({
      success: false,
      statusCode: 503,
      message:
        "Hệ thống email chưa được cấu hình. Vui lòng liên hệ quản trị viên.",
    });
  }

  const existUser = await User.findOne({ email });
  if (existUser) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Email đã tồn tại",
    });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const newUser = await User.create({
    email,
    password,
    name,
    phoneNumber: phoneNumber ? Number(phoneNumber) : undefined,
    isVerified: false,
    verificationToken: token,
  });

  try {
    await sendVerificationEmail(email, name, token);
  } catch (error) {
    console.error("[Mail] Register verification failed:", {
      message: error?.message,
      code: error?.code,
      responseCode: error?.responseCode,
      stack: error?.stack,
    });
    await rollbackRegistration(newUser._id);
    return res.status(503).json({
      success: false,
      statusCode: 503,
      message: mapEmailSendError(error),
      debug:
        configenv.NODE_ENV === "development"
          ? {
              message: error?.message,
              code: error?.code,
              responseCode: error?.responseCode,
            }
          : undefined,
    });
  }

  await getOrCreateAgencyForUser(newUser, {
    name: `${name} - Đại lý`,
    phone: phoneNumber,
  });

  newUser.password = undefined;

  res.status(201).json({
    success: true,
    statusCode: 201,
    message:
      "Đăng ký thành công. Vui lòng kiểm tra email để xác nhận tài khoản.",
    data: newUser,
  });
});

export const loginAuth = handleAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!configenv.JWT_SECRET || !configenv.JWT_REFRESH_SECRET) {
    return next(
      createError(
        500,
        "Thiếu JWT_SECRET hoặc JWT_REFRESH_SECRET trong file .env",
      ),
    );
  }

  const existUser = await User.findOne({ email });
  if (!existUser) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Email hoặc mật khẩu không đúng",
    });
  }

  if (!existUser.isVerified) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message:
        "Tài khoản chưa được xác nhận. Vui lòng kiểm tra email để xác nhận kích hoạt tài khoản.",
    });
  }

  const isMatch = await existUser.comparePassword(password);
  if (!isMatch) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Email hoặc mật khẩu không đúng",
    });
  }

  const accessToken = jwt.sign(
    { userId: existUser._id, role: existUser.role },
    configenv.JWT_SECRET,
    { expiresIn: "1h" },
  );

  const refreshToken = jwt.sign(
    { userId: existUser._id },
    configenv.JWT_REFRESH_SECRET,
    { expiresIn: "15d" },
  );

  existUser.password = undefined;

  const isProd = configenv.NODE_ENV === "production";

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: 15 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "Đăng nhập thành công",
    data: { accessToken, user: existUser },
  });
});

export const getMe = handleAsync(async (req, res) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "Lấy thông tin người dùng thành công",
    data: req.user,
  });
});

export const logoutAuth = handleAsync(async (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "Đăng xuất thành công",
    data: null,
  });
});

export const verifyAuth = handleAsync(async (req, res) => {
  const token = String(req.query.token || "")
    .trim()
    // some mail clients can wrap/encode; normalize spaces to plus
    .replace(/\s/g, "");

  if (!token) {
    return res
      .status(400)
      .send("<h1>Lỗi xác thực</h1><p>Mã token không hợp lệ.</p>");
  }

  const user = await User.findOne({ verificationToken: token });
  if (!user) {
    return res
      .status(400)
      .send(
        "<h1>Lỗi xác thực</h1><p>Mã xác thực không hợp lệ hoặc đã được thay thế bằng mã mới (do bạn bấm gửi lại email xác thực). Vui lòng quay lại trang đăng nhập và bấm <strong>Gửi lại email xác thực</strong>.</p>",
      );
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  await user.save();

  const feUrl = configenv.FE_PORT || "http://localhost:5173";
  res.redirect(`${feUrl}/login?verified=true`);
});

export const resendVerification = handleAsync(async (req, res) => {
  const { email } = req.body;

  if (!isEmailConfigured()) {
    return res.status(503).json({
      success: false,
      statusCode: 503,
      message: "Hệ thống email chưa được cấu hình.",
    });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        "Nếu email tồn tại và chưa xác thực, chúng tôi đã gửi lại link kích hoạt.",
    });
  }

  if (user.isVerified) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Tài khoản này đã được xác thực. Bạn có thể đăng nhập.",
    });
  }

  // IMPORTANT:
  // Don't rotate token on resend; rotating makes old email link invalid
  // and confuses users. Only generate if missing.
  const token = user.verificationToken || crypto.randomBytes(32).toString("hex");
  if (!user.verificationToken) {
    user.verificationToken = token;
    await user.save();
  }

  try {
    await sendVerificationEmail(user.email, user.name, token);
  } catch (error) {
    console.error("[Mail] Resend verification failed:", {
      message: error?.message,
      code: error?.code,
      responseCode: error?.responseCode,
      stack: error?.stack,
    });
    return res.status(503).json({
      success: false,
      statusCode: 503,
      message: mapEmailSendError(error),
      debug:
        configenv.NODE_ENV === "development"
          ? {
              message: error?.message,
              code: error?.code,
              responseCode: error?.responseCode,
            }
          : undefined,
    });
  }

  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "Đã gửi lại email xác thực. Vui lòng kiểm tra hộp thư.",
  });
});

export const updateProfile = handleAsync(async (req, res, next) => {
  const { name, email, phoneNumber, address, password } = req.body;
  const userId = req.user._id;

  const user = await User.findById(userId);
  if (!user) {
    return next(createError(404, "Không tìm thấy người dùng"));
  }

  if (email && email !== user.email) {
    const existUser = await User.findOne({ email });
    if (existUser) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: "Email đã tồn tại",
      });
    }
    user.email = email;
  }

  if (name) user.name = name;
  if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
  if (address !== undefined) user.address = address;
  if (password) {
    user.password = password;
  }

  await user.save();
  user.password = undefined;

  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "Cập nhật thông tin hồ sơ thành công",
    data: user,
  });
});
