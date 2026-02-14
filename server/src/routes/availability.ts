import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  getAvailability,
  setAvailability,
} from "../controllers/availability.controller";

export const availabilityRoutes = Router();

availabilityRoutes.use(requireAuth());

availabilityRoutes.get("/", getAvailability);
availabilityRoutes.put("/", setAvailability);
