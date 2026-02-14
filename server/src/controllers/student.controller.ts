import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler";

export async function listStudents(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { search, tag, page = "1", limit = "20" } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { tutorId, archived: false };

    if (search) {
      where.OR = [
        { firstName: { contains: search as string, mode: "insensitive" } },
        { lastName: { contains: search as string, mode: "insensitive" } },
        { email: { contains: search as string, mode: "insensitive" } },
      ];
    }

    if (tag) {
      where.tags = { some: { tag: { name: tag as string } } };
    }

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        include: {
          tags: { include: { tag: true } },
          _count: { select: { lessonAttendees: true, studentPackages: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: Number(limit),
      }),
      prisma.student.count({ where }),
    ]);

    res.json({ students, total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    next(error);
  }
}

export async function createStudent(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { firstName, lastName, email, phone, notes, tags } = req.body;

    if (!firstName) {
      throw new AppError(400, "First name is required");
    }

    const student = await prisma.student.create({
      data: {
        tutorId,
        firstName,
        lastName,
        email,
        phone,
        notes,
      },
      include: { tags: { include: { tag: true } } },
    });

    // Add tags if provided
    if (tags && Array.isArray(tags) && tags.length > 0) {
      for (const tagName of tags) {
        const tag = await prisma.tag.upsert({
          where: { name_tutorId: { name: tagName, tutorId } },
          create: { name: tagName, tutorId },
          update: {},
        });
        await prisma.studentTag.create({
          data: { studentId: student.id, tagId: tag.id },
        });
      }
    }

    const result = await prisma.student.findUnique({
      where: { id: student.id },
      include: { tags: { include: { tag: true } } },
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getStudent(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;

    const student = await prisma.student.findFirst({
      where: { id, tutorId },
      include: {
        tags: { include: { tag: true } },
        lessonAttendees: {
          include: {
            lesson: true,
          },
          orderBy: { lesson: { startTime: "desc" } },
          take: 20,
        },
        studentPackages: {
          include: { template: true },
        },
      },
    });

    if (!student) {
      throw new AppError(404, "Student not found");
    }

    res.json(student);
  } catch (error) {
    next(error);
  }
}

export async function updateStudent(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;
    const { firstName, lastName, email, phone, notes } = req.body;

    const existing = await prisma.student.findFirst({
      where: { id, tutorId },
    });
    if (!existing) {
      throw new AppError(404, "Student not found");
    }

    const student = await prisma.student.update({
      where: { id },
      data: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(notes !== undefined && { notes }),
      },
      include: { tags: { include: { tag: true } } },
    });

    res.json(student);
  } catch (error) {
    next(error);
  }
}

export async function deleteStudent(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;

    const existing = await prisma.student.findFirst({
      where: { id, tutorId },
    });
    if (!existing) {
      throw new AppError(404, "Student not found");
    }

    // Soft delete (archive)
    await prisma.student.update({
      where: { id },
      data: { archived: true },
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function addTag(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;
    const { name, color } = req.body;

    if (!name) {
      throw new AppError(400, "Tag name is required");
    }

    const tag = await prisma.tag.upsert({
      where: { name_tutorId: { name, tutorId } },
      create: { name, tutorId, ...(color && { color }) },
      update: { ...(color && { color }) },
    });

    await prisma.studentTag.upsert({
      where: { studentId_tagId: { studentId: id, tagId: tag.id } },
      create: { studentId: id, tagId: tag.id },
      update: {},
    });

    res.json(tag);
  } catch (error) {
    next(error);
  }
}

export async function removeTag(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id, tagId } = req.params;

    await prisma.studentTag.delete({
      where: { studentId_tagId: { studentId: id, tagId } },
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
