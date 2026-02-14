import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler";

export async function listLessons(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { start, end } = req.query;

    const where: any = { tutorId };
    if (start && end) {
      where.startTime = {
        gte: new Date(start as string),
        lte: new Date(end as string),
      };
    }

    const lessons = await prisma.lesson.findMany({
      where,
      include: {
        course: true,
        attendees: { include: { student: true } },
        notes: true,
      },
      orderBy: { startTime: "asc" },
    });

    res.json(lessons);
  } catch (error) {
    next(error);
  }
}

export async function createLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const {
      title,
      courseId,
      startTime,
      endTime,
      locationType,
      location,
      description,
      studentIds,
    } = req.body;

    if (!title || !startTime || !endTime) {
      throw new AppError(400, "Title, startTime, and endTime are required");
    }

    const lesson = await prisma.lesson.create({
      data: {
        tutorId,
        title,
        courseId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        locationType,
        location,
        description,
        attendees: studentIds?.length
          ? {
              create: studentIds.map((sid: string) => ({ studentId: sid })),
            }
          : undefined,
      },
      include: {
        course: true,
        attendees: { include: { student: true } },
      },
    });

    res.status(201).json(lesson);
  } catch (error) {
    next(error);
  }
}

export async function createRecurring(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const {
      title,
      courseId,
      startTime,
      endTime,
      locationType,
      location,
      studentIds,
      repeatWeeks,
    } = req.body;

    if (!title || !startTime || !endTime || !repeatWeeks) {
      throw new AppError(
        400,
        "Title, startTime, endTime, and repeatWeeks are required"
      );
    }

    const recurringId = `rec_${Date.now()}`;
    const baseStart = new Date(startTime);
    const baseEnd = new Date(endTime);
    const lessons = [];

    for (let i = 0; i < repeatWeeks; i++) {
      const lessonStart = new Date(baseStart);
      lessonStart.setDate(lessonStart.getDate() + i * 7);
      const lessonEnd = new Date(baseEnd);
      lessonEnd.setDate(lessonEnd.getDate() + i * 7);

      const lesson = await prisma.lesson.create({
        data: {
          tutorId,
          title,
          courseId,
          startTime: lessonStart,
          endTime: lessonEnd,
          locationType,
          location,
          recurringId,
          attendees: studentIds?.length
            ? {
                create: studentIds.map((sid: string) => ({ studentId: sid })),
              }
            : undefined,
        },
        include: {
          attendees: { include: { student: true } },
        },
      });
      lessons.push(lesson);
    }

    res.status(201).json(lessons);
  } catch (error) {
    next(error);
  }
}

export async function updateLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;
    const { title, startTime, endTime, locationType, location, description, status } =
      req.body;

    const existing = await prisma.lesson.findFirst({
      where: { id, tutorId },
    });
    if (!existing) {
      throw new AppError(404, "Lesson not found");
    }

    const lesson = await prisma.lesson.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(startTime !== undefined && { startTime: new Date(startTime) }),
        ...(endTime !== undefined && { endTime: new Date(endTime) }),
        ...(locationType !== undefined && { locationType }),
        ...(location !== undefined && { location }),
        ...(description !== undefined && { description }),
        ...(status !== undefined && { status }),
      },
      include: {
        course: true,
        attendees: { include: { student: true } },
        notes: true,
      },
    });

    res.json(lesson);
  } catch (error) {
    next(error);
  }
}

export async function deleteLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;

    const existing = await prisma.lesson.findFirst({
      where: { id, tutorId },
    });
    if (!existing) {
      throw new AppError(404, "Lesson not found");
    }

    await prisma.lesson.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function getConflicts(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;

    const lesson = await prisma.lesson.findFirst({
      where: { id, tutorId },
    });
    if (!lesson) {
      throw new AppError(404, "Lesson not found");
    }

    const conflicts = await prisma.lesson.findMany({
      where: {
        tutorId,
        id: { not: id },
        status: "SCHEDULED",
        OR: [
          {
            startTime: { lt: lesson.endTime },
            endTime: { gt: lesson.startTime },
          },
        ],
      },
      include: { attendees: { include: { student: true } } },
    });

    res.json(conflicts);
  } catch (error) {
    next(error);
  }
}

export async function updateAttendance(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;
    const { attendees } = req.body;

    const lesson = await prisma.lesson.findFirst({
      where: { id, tutorId },
    });
    if (!lesson) {
      throw new AppError(404, "Lesson not found");
    }

    // Batch update attendance
    for (const att of attendees) {
      await prisma.lessonAttendee.update({
        where: { id: att.id },
        data: { attendance: att.attendance },
      });
    }

    const updated = await prisma.lesson.findUnique({
      where: { id },
      include: { attendees: { include: { student: true } } },
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
}

export async function addNote(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { id } = req.params;
    const { content } = req.body;

    const lesson = await prisma.lesson.findFirst({
      where: { id, tutorId },
    });
    if (!lesson) {
      throw new AppError(404, "Lesson not found");
    }

    const note = await prisma.lessonNote.create({
      data: {
        lessonId: id,
        content: content || "",
      },
    });

    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
}

export async function updateNote(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { noteId } = req.params;
    const { content } = req.body;

    const note = await prisma.lessonNote.update({
      where: { id: noteId },
      data: { content },
    });

    res.json(note);
  } catch (error) {
    next(error);
  }
}

export async function deleteNote(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { noteId } = req.params;

    await prisma.lessonNote.delete({ where: { id: noteId } });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
