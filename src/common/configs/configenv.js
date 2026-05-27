import dotenv from "dotenv";

dotenv.config({
  // options
});

export const configEnv = {
  PORT: process.env.PORT || 5000,
  FE_PORT: process.env.FE_PORT,
  FE_ORIGINS: process.env.FE_ORIGINS,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  RESET_PASSWORD_SECRET: process.env.RESET_PASSWORD_SECRET,
  RESET_PASSWORD_SECRET: process.env.RESET_PASSWORD_SECRET,
  EMAIL_HOST: process.env.EMAIL_HOST,
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
};
