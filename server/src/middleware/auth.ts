import { clerkMiddleware, requireAuth } from "@clerk/express";
import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "./error-handler";

export { clerkMiddleware, requireAuth };

// Extend Express Request with our user
declare global {
  namespace Express {
    interface Request {
      dbUser?: {
        id: string;
        clerkId: string;
        email: string;
        role: string | null;
        onboarded: boolean;
      };
    }
  }
}

function getClerkUserId(req: Request): string | null {
  const auth = (req as any).auth;
  return auth?.userId || auth?.subject || null;
}

// Middleware to load the database user from Clerk auth
export async function loadUser(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const userId = getClerkUserId(req);
    if (!userId) {
      return next();
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: {
        id: true,
        clerkId: true,
        email: true,
        role: true,
        onboarded: true,
      },
    });

    if (user) {
      req.dbUser = user;
    }

    next();
  } catch (error) {
    next(error);
  }
}

// Middleware to require a specific role
export function requireRole(role: "TUTOR" | "STUDENT") {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.dbUser) {
      throw new AppError(401, "Not authenticated");
    }
    if (req.dbUser.role !== role) {
      throw new AppError(403, "Insufficient permissions");
    }
    next();
  };
}
