import { Router } from "express";
import validBodyRequest from "../../common/utils/validBodyRequest.js";
import {
  createProvider,
  getProviderDetail,
  getProviders,
  restoreProvider,
  softDeleteProvider,
  updateProvider,
} from "./provider.controller.js";
import {
  providerCreateSchema,
  providerUpdateSchema,
} from "./provider.schema.js";

const providerRouter = Router();

providerRouter.post("/", validBodyRequest(providerCreateSchema), createProvider);
providerRouter.get("/", getProviders);
providerRouter.get("/:id", getProviderDetail);
providerRouter.patch(
  "/:id",
  validBodyRequest(providerUpdateSchema),
  updateProvider,
);
providerRouter.delete("/:id", softDeleteProvider);
providerRouter.patch("/restore/:id", restoreProvider);

export default providerRouter;
