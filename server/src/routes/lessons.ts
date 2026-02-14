import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  listLessons,
  createLesson,
  updateLesson,
  deleteLesson,
  createRecurring,
  getConflicts,
  updateAttendance,
  addNote,
  updateNote,
  deleteNote,
} from "../controllers/lesson.controller";

export const lessonRoutes = Router();

lessonRoutes.use(requireAuth());

lessonRoutes.get("/", listLessons);
lessonRoutes.post("/", createLesson);
lessonRoutes.post("/recurring", createRecurring);
lessonRoutes.put("/:id", updateLesson);
lessonRoutes.delete("/:id", deleteLesson);
lessonRoutes.get("/:id/conflicts", getConflicts);
lessonRoutes.put("/:id/attendance", updateAttendance);
lessonRoutes.post("/:id/notes", addNote);
lessonRoutes.put("/:id/notes/:noteId", updateNote);
lessonRoutes.delete("/:id/notes/:noteId", deleteNote);
