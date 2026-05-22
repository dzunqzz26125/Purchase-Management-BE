import jwt from "jsonwebtoken";
import createError from "../utils/createError.js";
import { configenv } from "../configs/configenv.js";
import { User } from "../../modules/user/user.model.js";

const authenticate = async (req, res, next) => {
  try {
    const headerToken = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null;
    const token = headerToken || req.cookies?.accessToken;

    if (!token) {
      return next(createError(401, "Unauthorized"));
    }

    if (!configenv.JWT_SECRET) {
      return next(createError(500, "JWT_SECRET is not configured"));
    }

    const decoded = jwt.verify(token, configenv.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user || user.isBlocked) {
      return next(createError(401, "Unauthorized"));
    }

    req.user = user;
    next();
  } catch {
    return next(createError(401, "Invalid or expired token"));
  }
};

export default authenticate;
