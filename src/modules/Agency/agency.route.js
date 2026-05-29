import { Router } from "express";
import validBodyRequest from "../../common/utils/validBodyRequest.js";
import {
  createMyAgency,
  getMyAgency,
  updateMyAgency,
} from "./agency.controller.js";
import {
  agencyCreateSchema,
  agencyUpdateSchema,
} from "./agency.schema.js";

const agencyRouter = Router();

agencyRouter.get("/me", getMyAgency);
agencyRouter.post("/", validBodyRequest(agencyCreateSchema), createMyAgency);
agencyRouter.put("/me", validBodyRequest(agencyUpdateSchema), updateMyAgency);

export default agencyRouter;
