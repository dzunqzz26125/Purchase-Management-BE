import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import connectDB from "./src/common/configs/connectDB.js";
import { corsOptions } from "./src/common/configs/corsOptions.js";
import errorHandler from "./src/common/middlewares/errorHandler.js";
import notFoundHandler from "./src/common/middlewares/notfoundHandler.js";
import router from "./src/routes/index.js";
import { configenv } from "./src/common/configs/configenv.js";
import { verifyEmailTransport } from "./src/common/services/mailService.js";


const app = express();

connectDB();

app.use(cors(corsOptions));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "Purchase Management Backend — dùng prefix /api",
    data: { apiRoot: "/api" },
  });
});

app.use(express.json());
app.use(cookieParser());

app.use("/api", router);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(configenv.PORT, async () => {
  console.log(
    `Ứng dụng của bạn đang được khởi động trên cổng ${configenv.PORT}`,
  );
  console.log(`BE_URL: ${configenv.BE_URL}`);
  console.log(`FE_PORT: ${configenv.FE_PORT}`);

  try {
    const emailStatus = await verifyEmailTransport();
    console.log(`[Email] ${emailStatus.message}`);
  } catch (err) {
    console.warn(`[Email] Cảnh báo: ${err?.message || err}`);
  }
});
