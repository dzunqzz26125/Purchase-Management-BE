import { configenv } from "./configenv.js";

const buildAllowedOrigins = () => {
  const set = new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://po-management-app.netlify.app",
  ]);

  const fePort = configenv.FE_PORT?.trim().replace(/\/$/, "");
  if (fePort && fePort !== "*") {
    set.add(fePort);
  }

  const extra = configenv.FE_ORIGINS?.trim();
  if (extra) {
    extra.split(",").forEach((item) => {
      const o = item.trim().replace(/\/$/, "");
      if (o) set.add(o);
    });
  }

  return set;
};

const allowedOrigins = buildAllowedOrigins();

export const isOriginAllowed = (origin) => {
  if (!origin) return true;

  const normalized = origin.replace(/\/$/, "");

  if (allowedOrigins.has(normalized)) return true;

  // Netlify production + deploy previews: https://xxx--yyy.netlify.app
  if (/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.netlify\.app$/i.test(normalized)) {
    return true;
  }

  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized)) {
    return true;
  }

  return false;
};

/** @type {import("cors").CorsOptions} */
export const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }
    if (isOriginAllowed(origin)) {
      return callback(null, origin);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};
