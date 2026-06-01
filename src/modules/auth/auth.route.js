import { Router } from "express";
import authenticate from "../../common/middlewares/authenticate.js";
import {
  getMe,
  loginAuth,
  logoutAuth,
  registerAuth,
  resendVerification,
  verifyAuth,
  updateProfile,
} from "./auth.controller.js";
import validBodyRequest from "../../common/utils/validBodyRequest.js";
import {
  loginAuthSchema,
  registerAuthSchema,
  resendVerificationSchema,
} from "./auth.schema.js";

const authRouter = Router();

authRouter.post(
  "/register",
  validBodyRequest(registerAuthSchema),
  registerAuth,
);

authRouter.post("/login", validBodyRequest(loginAuthSchema), loginAuth);
authRouter.post(
  "/resend-verification",
  validBodyRequest(resendVerificationSchema),
  resendVerification,
);
authRouter.get("/verify", verifyAuth);
authRouter.get("/me", authenticate, getMe);
authRouter.post("/logout", authenticate, logoutAuth);
authRouter.put("/profile", authenticate, updateProfile);

// Tránh request /auth/* không khớp route rơi xuống middleware authenticate (gây 401)
authRouter.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: `API auth ${req.method} ${req.originalUrl} không tồn tại`,
  });
});

export default authRouter;
