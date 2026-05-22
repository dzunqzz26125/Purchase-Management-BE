import createError from "../utils/createError.js";

const authorize =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!req.user) {
      return next(createError(401, "Unauthorized"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(createError(403, "Forbidden"));
    }

    next();
  };

export default authorize;
