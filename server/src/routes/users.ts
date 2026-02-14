import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  getMe,
  updateMe,
  completeOnboarding,
} from "../controllers/user.controller";

export const userRoutes = Router();

userRoutes.use(requireAuth());

userRoutes.get("/me", getMe);
userRoutes.put("/me", updateMe);
userRoutes.post("/me/complete-onboarding", completeOnboarding);
