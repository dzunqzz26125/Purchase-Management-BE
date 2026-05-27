import jwt from "jsonwebtoken";
import handleAsync from "../../common/utils/handleAsync.js";
import { User } from "../user/user.model.js";
import { configenv } from "../../common/configs/configenv.js";
import createError from "../../common/utils/createError.js";
import crypto from "crypto";
import { sendVerificationEmail } from "../../common/services/mailService.js";


// REGISTER
export const registerAuth = handleAsync(async (req, res, next) => {
  const { email, password, name } = req.body;

  // 1. Check email tồn tại
  const existUser = await User.findOne({ email });
  if (existUser) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Email đã tồn tại",
    });
  }

  // 2. Tạo user (password sẽ được hash ở model)
  const token = crypto.randomBytes(32).toString("hex");
  const newUser = await User.create({
    email,
    password,
    name,
    isVerified: false,
    verificationToken: token,
  });

  // Gửi mail xác thực (chạy nền)
  sendVerificationEmail(email, name, token);

  // 3. Ẩn password
  newUser.password = undefined;

  res.status(201).json({
    success: true,
    statusCode: 201,
    message: "Đăng ký thành công. Vui lòng kiểm tra email để xác nhận tài khoản.",
    data: newUser,
  });
});

// LOGIN
export const loginAuth = handleAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!configenv.JWT_SECRET || !configenv.JWT_REFRESH_SECRET) {
    return next(
      createError(
        500,
        "Thiếu JWT_SECRET hoặc JWT_REFRESH_SECRET trong file .env"
      )
    );
  }

  // 1. Tìm user
  const existUser = await User.findOne({ email });
  if (!existUser) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Email hoặc mật khẩu không đúng",
    });
  }

  // Kiểm tra xác thực email
  if (!existUser.isVerified) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Tài khoản chưa được xác nhận. Vui lòng kiểm tra email để xác nhận kích hoạt tài khoản.",
    });
  }

  // 2. So sánh password (dùng method trong model)
  const isMatch = await existUser.comparePassword(password);
  if (!isMatch) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: "Email hoặc mật khẩu không đúng",
    });
  }

  // 3. Tạo token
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

  // 4. Ẩn password
  existUser.password = undefined;

  const isProd = configenv.NODE_ENV === "production";

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
  })

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: 15 * 24 * 60 * 60 * 1000,
  })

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

export const verifyAuth = handleAsync(async (req, res, next) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).send("<h1>Lỗi xác thực</h1><p>Mã token không hợp lệ.</p>");
  }

  const user = await User.findOne({ verificationToken: token });
  if (!user) {
    return res.status(400).send("<h1>Lỗi xác thực</h1><p>Mã xác thực không hợp lệ hoặc tài khoản đã được kích hoạt.</p>");
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  await user.save();

  const feUrl = configenv.FE_PORT || "http://localhost:5173";
  res.redirect(`${feUrl}/login?verified=true`);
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

