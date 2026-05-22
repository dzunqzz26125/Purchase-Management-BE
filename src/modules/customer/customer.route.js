import { Router } from "express";
import validBodyRequest from "../../common/utils/validBodyRequest.js";
import {
  createCustomer,
  getCustomerDetail,
  getCustomers,
  softDeleteCustomer,
  updateCustomer,
} from "./customer.controller.js";
import {
  customerCreateSchema,
  customerUpdateSchema,
} from "./customer.schema.js";

const customerRouter = Router();

customerRouter.post("/", validBodyRequest(customerCreateSchema), createCustomer);
customerRouter.get("/", getCustomers);
customerRouter.get("/:id", getCustomerDetail);
customerRouter.patch(
  "/:id",
  validBodyRequest(customerUpdateSchema),
  updateCustomer,
);
customerRouter.delete("/:id", softDeleteCustomer);

export default customerRouter;
