import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler";

export async function listCourses(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;

    const courses = await prisma.course.findMany({
      where: { tutorId, active: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(courses);
  } catch (error) {
    next(error);
  }
}

export async function createCourse(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const {
      name,
      description,
      durationMin,
      price,
      currency,
      maxStudents,
      locationType,
      location,
      color,
    } = req.body;

    if (!name) {
      throw new AppError(400, "Course name is required");
    }

    const course = await prisma.course.create({
      data: {
        tutorId,
        name,
        description,
        durationMin: durationMin || 60,
        price,
        currency,
        maxStudents: maxStudents || 1,
        locationType,
        location,
        color,
      },
    });

    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
}

export async function updateCourse(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;

    const existing = await prisma.course.findFirst({
      where: { id, tutorId },
    });
    if (!existing) {
      throw new AppError(404, "Course not found");
    }

    const course = await prisma.course.update({
      where: { id },
      data: req.body,
    });

    res.json(course);
  } catch (error) {
    next(error);
  }
}

export async function deleteCourse(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;

    const existing = await prisma.course.findFirst({
      where: { id, tutorId },
    });
    if (!existing) {
      throw new AppError(404, "Course not found");
    }

    await prisma.course.update({
      where: { id },
      data: { active: false },
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
