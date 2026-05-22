import { Router } from "express";
import validBodyRequest from "../../common/utils/validBodyRequest.js";
import {
  completePurchaseOrder,
  createPurchaseOrder,
  getPurchaseOrderDetail,
  getPurchaseOrders,
  restorePurchaseOrder,
  softDeletePurchaseOrder,
  updatePurchaseOrder,
} from "./po.controller.js";
import {
  purchaseOrderCreateSchema,
  purchaseOrderReceiveSchema,
  purchaseOrderUpdateSchema,
} from "./po.schema.js";

const purchaseOrderRouter = Router();

purchaseOrderRouter.post(
  "/",
  validBodyRequest(purchaseOrderCreateSchema),
  createPurchaseOrder,
);
purchaseOrderRouter.get("/", getPurchaseOrders);
purchaseOrderRouter.get("/:id", getPurchaseOrderDetail);
purchaseOrderRouter.post(
  "/:id/complete",
  validBodyRequest(purchaseOrderReceiveSchema),
  completePurchaseOrder,
);
purchaseOrderRouter.patch(
  "/:id",
  validBodyRequest(purchaseOrderUpdateSchema),
  updatePurchaseOrder,
);
purchaseOrderRouter.delete("/:id", softDeletePurchaseOrder);
purchaseOrderRouter.patch("/restore/:id", restorePurchaseOrder);

export default purchaseOrderRouter;
