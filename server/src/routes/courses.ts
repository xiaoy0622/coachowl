import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/course.controller";

export const courseRoutes = Router();

courseRoutes.use(requireAuth());

courseRoutes.get("/", listCourses);
courseRoutes.post("/", createCourse);
courseRoutes.put("/:id", updateCourse);
courseRoutes.delete("/:id", deleteCourse);
