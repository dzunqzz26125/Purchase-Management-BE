import { Router } from "express";
import validBodyRequest from "../../common/utils/validBodyRequest.js";
import { createDebtPayment, getPayments } from "./payment.controller.js";
import { paymentCreateSchema } from "./payment.schema.js";

const paymentRouter = Router();

paymentRouter.post("/", validBodyRequest(paymentCreateSchema), createDebtPayment);
paymentRouter.get("/", getPayments);

export default paymentRouter;
