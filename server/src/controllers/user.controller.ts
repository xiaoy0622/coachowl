import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler";

function getClerkUserId(req: Request): string {
  const auth = (req as any).auth;
  return auth?.userId || auth?.subject;
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    const clerkId = getClerkUserId(req);
    if (!clerkId) {
      throw new AppError(401, "Not authenticated");
    }

    const user = await prisma.user.findUnique({
      where: { clerkId },
      include: {
        tutorProfile: true,
        studentProfile: true,
      },
    });

    if (!user) {
      const newUser = await prisma.user.create({
        data: {
          clerkId,
          email: "",
        },
      });
      return res.json(newUser);
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateMe(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const clerkId = getClerkUserId(req);
    if (!clerkId) throw new AppError(401, "Not authenticated");
    const { firstName, lastName, phone, timezone } = req.body;

    const user = await prisma.user.update({
      where: { clerkId },
      data: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(phone !== undefined && { phone }),
        ...(timezone !== undefined && { timezone }),
      },
    });

    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function completeOnboarding(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const clerkId = getClerkUserId(req);
    if (!clerkId) throw new AppError(401, "Not authenticated");
    const { role, firstName, lastName, phone, bio, slug, specialties, isPublic, interests } = req.body;

    if (!role || !["TUTOR", "STUDENT"].includes(role)) {
      throw new AppError(400, "Valid role (TUTOR or STUDENT) is required");
    }

    const user = await prisma.user.update({
      where: { clerkId },
      data: {
        role,
        firstName,
        lastName,
        phone,
        onboarded: true,
        ...(role === "TUTOR" && {
          tutorProfile: {
            create: {
              bio: bio || null,
              slug: slug || null,
              specialties: specialties || [],
              isPublic: isPublic ?? false,
            },
          },
        }),
        ...(role === "STUDENT" && {
          studentProfile: {
            create: {
              interests: interests || [],
            },
          },
        }),
      },
      include: {
        tutorProfile: true,
        studentProfile: true,
      },
    });

    res.json(user);
  } catch (error) {
    next(error);
  }
}
