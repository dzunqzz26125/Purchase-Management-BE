import { Router } from "express";
import { getAnalytics } from "./analytics.controller.js";

const analyticsRouter = Router();

analyticsRouter.get("/dashboard", getAnalytics);

export default analyticsRouter;
