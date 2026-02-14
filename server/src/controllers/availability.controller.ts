import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";

export async function getAvailability(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;

    const availability = await prisma.availability.findMany({
      where: { tutorId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });

    res.json(availability);
  } catch (error) {
    next(error);
  }
}

export async function setAvailability(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { slots } = req.body;

    // Replace all availability slots
    await prisma.availability.deleteMany({ where: { tutorId } });

    if (slots && Array.isArray(slots) && slots.length > 0) {
      await prisma.availability.createMany({
        data: slots.map(
          (slot: { dayOfWeek: number; startTime: string; endTime: string }) => ({
            tutorId,
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
          })
        ),
      });
    }

    const availability = await prisma.availability.findMany({
      where: { tutorId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });

    res.json(availability);
  } catch (error) {
    next(error);
  }
}
