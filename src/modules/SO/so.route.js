import { Router } from "express";
import validBodyRequest from "../../common/utils/validBodyRequest.js";
import {
  createSalesOrder,
  getSalesOrderDetail,
  getSalesOrders,
  restoreSalesOrder,
  softDeleteSalesOrder,
  updateSalesOrder,
} from "./so.controller.js";
import { salesOrderCreateSchema, salesOrderUpdateSchema } from "./so.schema.js";

const salesOrderRouter = Router();

salesOrderRouter.post(
  "/",
  validBodyRequest(salesOrderCreateSchema),
  createSalesOrder,
);
salesOrderRouter.get("/", getSalesOrders);
salesOrderRouter.get("/:id", getSalesOrderDetail);
salesOrderRouter.patch(
  "/:id",
  validBodyRequest(salesOrderUpdateSchema),
  updateSalesOrder,
);
salesOrderRouter.delete("/:id", softDeleteSalesOrder);
salesOrderRouter.patch("/restore/:id", restoreSalesOrder);

export default salesOrderRouter;
