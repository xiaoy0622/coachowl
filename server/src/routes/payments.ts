import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listPayments,
  createPayment,
  getRevenueReport,
} from "../controllers/payment.controller";

export const paymentRoutes = Router();

paymentRoutes.use(requireAuth());

paymentRoutes.get("/", listPayments);
paymentRoutes.post("/", createPayment);
paymentRoutes.get("/reports/revenue", getRevenueReport);
