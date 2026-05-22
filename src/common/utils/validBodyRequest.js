import { ZodError } from "zod";
import createError from "./createError.js";

const validBodyRequest = (schema) => (req, res, next) => {
  try {
    const data = schema.parse(req.body);
    req.body = data;
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const allMessages = error.issues
        .map((issue) => {
          const field = issue.path?.length ? issue.path.join(".") : "body";
          return `${field}: ${issue.message}`;
        })
        .join("; ");
      return next(createError(400, allMessages || "Dữ liệu không hợp lệ"));
    }
    return next(createError(400, error.message || "Dữ liệu không hợp lệ"));
  }
};

export default validBodyRequest;
