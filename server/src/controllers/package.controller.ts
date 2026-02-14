import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler";

export async function listTemplates(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;

    const templates = await prisma.packageTemplate.findMany({
      where: { tutorId, active: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(templates);
  } catch (error) {
    next(error);
  }
}

export async function createTemplate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { name, totalLessons, price, currency, validDays } = req.body;

    if (!name || !totalLessons || !price) {
      throw new AppError(400, "Name, total lessons, and price are required");
    }

    const template = await prisma.packageTemplate.create({
      data: {
        tutorId,
        name,
        totalLessons,
        price,
        currency,
        validDays,
      },
    });

    res.status(201).json(template);
  } catch (error) {
    next(error);
  }
}

export async function assignPackage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { studentId } = req.params;
    const { templateId } = req.body;

    const template = await prisma.packageTemplate.findUnique({
      where: { id: templateId },
    });
    if (!template) {
      throw new AppError(404, "Package template not found");
    }

    const expiresAt = template.validDays
      ? new Date(Date.now() + template.validDays * 24 * 60 * 60 * 1000)
      : null;

    const studentPackage = await prisma.studentPackage.create({
      data: {
        studentId,
        templateId,
        totalLessons: template.totalLessons,
        expiresAt,
      },
      include: { template: true },
    });

    res.status(201).json(studentPackage);
  } catch (error) {
    next(error);
  }
}

export async function getStudentPackages(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { studentId } = req.params;

    const packages = await prisma.studentPackage.findMany({
      where: { studentId },
      include: { template: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(packages);
  } catch (error) {
    next(error);
  }
}

export async function deductLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    const pkg = await prisma.studentPackage.findUnique({
      where: { id },
    });
    if (!pkg) {
      throw new AppError(404, "Student package not found");
    }

    if (pkg.usedLessons >= pkg.totalLessons) {
      throw new AppError(400, "No remaining lessons in this package");
    }

    if (pkg.expiresAt && pkg.expiresAt < new Date()) {
      throw new AppError(400, "This package has expired");
    }

    const updated = await prisma.studentPackage.update({
      where: { id },
      data: { usedLessons: pkg.usedLessons + 1 },
      include: { template: true },
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
}
