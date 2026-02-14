import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler";

export async function getPublicAvailability(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { tutorSlug } = req.params;

    const profile = await prisma.tutorProfile.findUnique({
      where: { slug: tutorSlug },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!profile) {
      throw new AppError(404, "Tutor not found");
    }

    const availability = await prisma.availability.findMany({
      where: { tutorId: profile.userId },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });

    const courses = await prisma.course.findMany({
      where: { tutorId: profile.userId, active: true },
      select: {
        id: true,
        name: true,
        description: true,
        durationMin: true,
        price: true,
        currency: true,
        locationType: true,
      },
    });

    const settings = await prisma.bookingSetting.findUnique({
      where: { tutorId: profile.userId },
    });

    res.json({
      tutor: {
        firstName: profile.user.firstName,
        lastName: profile.user.lastName,
        avatarUrl: profile.user.avatarUrl,
        bio: profile.bio,
      },
      availability,
      courses,
      welcomeMessage: settings?.welcomeMessage,
    });
  } catch (error) {
    next(error);
  }
}

export async function createPublicBooking(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { tutorSlug } = req.params;
    const { guestName, guestEmail, guestPhone, courseId, startTime, endTime, notes } =
      req.body;

    const profile = await prisma.tutorProfile.findUnique({
      where: { slug: tutorSlug },
    });
    if (!profile) {
      throw new AppError(404, "Tutor not found");
    }

    if (!guestName || !guestEmail || !startTime || !endTime) {
      throw new AppError(
        400,
        "Name, email, start time, and end time are required"
      );
    }

    const settings = await prisma.bookingSetting.findUnique({
      where: { tutorId: profile.userId },
    });

    const booking = await prisma.booking.create({
      data: {
        tutorId: profile.userId,
        guestName,
        guestEmail,
        guestPhone,
        courseId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        notes,
        status: settings?.requireApproval ? "PENDING" : "APPROVED",
      },
    });

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
}

export async function listBookings(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { status } = req.query;

    const where: any = { tutorId };
    if (status) {
      where.status = status;
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: { student: true },
      orderBy: { startTime: "asc" },
    });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
}

export async function approveBooking(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.update({
      where: { id },
      data: { status: "APPROVED" },
    });

    res.json(booking);
  } catch (error) {
    next(error);
  }
}

export async function rejectBooking(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.update({
      where: { id },
      data: { status: "REJECTED" },
    });

    res.json(booking);
  } catch (error) {
    next(error);
  }
}

export async function cancelBooking(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    res.json(booking);
  } catch (error) {
    next(error);
  }
}

export async function rescheduleBooking(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;
    const { startTime, endTime } = req.body;

    if (!startTime || !endTime) {
      throw new AppError(400, "Start time and end time are required");
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: {
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        status: "PENDING",
      },
    });

    res.json(booking);
  } catch (error) {
    next(error);
  }
}

export async function getBookingSettings(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;

    let settings = await prisma.bookingSetting.findUnique({
      where: { tutorId },
    });

    if (!settings) {
      settings = await prisma.bookingSetting.create({
        data: { tutorId },
      });
    }

    res.json(settings);
  } catch (error) {
    next(error);
  }
}

export async function updateBookingSettings(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const tutorId = req.dbUser!.id;
    const { requireApproval, cancellationHours, bookingLink, welcomeMessage } =
      req.body;

    const settings = await prisma.bookingSetting.upsert({
      where: { tutorId },
      create: {
        tutorId,
        requireApproval,
        cancellationHours,
        bookingLink,
        welcomeMessage,
      },
      update: {
        ...(requireApproval !== undefined && { requireApproval }),
        ...(cancellationHours !== undefined && { cancellationHours }),
        ...(bookingLink !== undefined && { bookingLink }),
        ...(welcomeMessage !== undefined && { welcomeMessage }),
      },
    });

    res.json(settings);
  } catch (error) {
    next(error);
  }
}
