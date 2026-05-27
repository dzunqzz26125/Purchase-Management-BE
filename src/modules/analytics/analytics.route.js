import { Router } from "express";
import { getAnalytics, getActivities } from "./analytics.controller.js";

const analyticsRouter = Router();

analyticsRouter.get("/dashboard", getAnalytics);
analyticsRouter.get("/activities", getActivities);

export default analyticsRouter;
