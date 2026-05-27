import { Router } from "express";
import authenticate from "../../common/middlewares/authenticate.js";
import {
  getMe,
  loginAuth,
  logoutAuth,
  registerAuth,
  verifyAuth,
  updateProfile,
} from "./auth.controller.js";
import validBodyRequest from "../../common/utils/validBodyRequest.js";
import { loginAuthSchema, registerAuthSchema } from "./auth.schema.js";

const authRouter = Router();

authRouter.post(
  "/register",
  validBodyRequest(registerAuthSchema),
  registerAuth,
);

authRouter.post("/login", validBodyRequest(loginAuthSchema), loginAuth);
authRouter.get("/verify", verifyAuth);
authRouter.get("/me", authenticate, getMe);
authRouter.post("/logout", authenticate, logoutAuth);
authRouter.put("/profile", authenticate, updateProfile);

export default authRouter;
