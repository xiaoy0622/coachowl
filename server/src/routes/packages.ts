import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listTemplates,
  createTemplate,
  assignPackage,
  getStudentPackages,
  deductLesson,
} from "../controllers/package.controller";

export const packageRoutes = Router();

packageRoutes.use(requireAuth());

packageRoutes.get("/", listTemplates);
packageRoutes.post("/", createTemplate);
packageRoutes.post("/students/:studentId", assignPackage);
packageRoutes.get("/students/:studentId", getStudentPackages);
packageRoutes.put("/:id/deduct", deductLesson);
