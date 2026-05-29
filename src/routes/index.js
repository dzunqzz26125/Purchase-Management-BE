import { Router } from "express";
import agencyRouter from "../modules/Agency/agency.route.js";
import authenticate from "../common/middlewares/authenticate.js";
import resolveAgency from "../common/middlewares/resolveAgency.js";
import productRouter from "../modules/product/product.route.js";
import authRouter from "../modules/auth/auth.route.js";
import categoryRouter from "../modules/category/category.route.js";
import providerRouter from "../modules/Provider/provider.route.js";
import purchaseOrderRouter from "../modules/PO/po.route.js";
import stockHistoryRouter from "../modules/Stock history/stohis.route.js";
import salesOrderRouter from "../modules/SO/so.route.js";
import customerRouter from "../modules/customer/customer.route.js";
import paymentRouter from "../modules/payment/payment.route.js";
import analyticsRouter from "../modules/analytics/analytics.route.js";

const router = Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: "Purchase Management API",
    data: {
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
        me: "GET /api/auth/me",
        logout: "POST /api/auth/logout",
      },
      resources: [
        "/api/products",
        "/api/categories",
        "/api/agencies",
        "/api/providers",
        "/api/customers",
        "/api/purchase-orders",
        "/api/sales-orders",
        "/api/payments",
        "/api/analytics/dashboard",
      ],
    },
  });
});

router.use("/auth", authRouter);

router.use(authenticate);
router.use(resolveAgency);
router.use("/agencies", agencyRouter);
router.use("/customers", customerRouter);
router.use("/products", productRouter);
router.use("/categories", categoryRouter);
router.use("/providers", providerRouter);
router.use("/purchase-orders", purchaseOrderRouter);
router.use("/sales-orders", salesOrderRouter);
router.use("/stock-history", stockHistoryRouter);
router.use("/payments", paymentRouter);
router.use("/analytics", analyticsRouter);

export default router;
