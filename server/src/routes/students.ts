import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listStudents,
  createStudent,
  getStudent,
  updateStudent,
  deleteStudent,
  addTag,
  removeTag,
} from "../controllers/student.controller";

export const studentRoutes = Router();

studentRoutes.use(requireAuth());

studentRoutes.get("/", listStudents);
studentRoutes.post("/", createStudent);
studentRoutes.get("/:id", getStudent);
studentRoutes.put("/:id", updateStudent);
studentRoutes.delete("/:id", deleteStudent);
studentRoutes.post("/:id/tags", addTag);
studentRoutes.delete("/:id/tags/:tagId", removeTag);
