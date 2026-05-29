import dotenv from "dotenv";

dotenv.config({
  //Option
});

export const configenv = {
  PORT: process.env.PORT || 3000,
  BE_URL: process.env.BE_URL || `http://localhost:${process.env.PORT || 3000}`,
  FE_PORT: process.env.FE_PORT || "http://localhost:5173",
  FE_ORIGINS: process.env.FE_ORIGINS || "http://localhost:5173",
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  RESET_PASSWORD_SECRET: process.env.RESET_PASSWORD_SECRET,
  RESET_PASSWORD_EXPIRE: process.env.RESET_PASSWORD_EXPIRE || "15m",
  EMAIL_HOST: process.env.EMAIL_HOST,
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
};

