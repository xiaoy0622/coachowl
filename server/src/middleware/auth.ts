import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "./error-handler";
import {
  fakeClerkMiddleware,
  fakeRequireAuth,
} from "../lib/dev-auth";

const isDevMode = !process.env.CLERK_SECRET_KEY || process.env.CLERK_SECRET_KEY.startsWith("sk_test_...");

// Conditionally load real Clerk or use fakes
let realClerkMiddleware: any;
let realRequireAuth: any;

if (!isDevMode) {
  // Only require @clerk/express when we have real keys
  const clerk = require("@clerk/express");
  realClerkMiddleware = clerk.clerkMiddleware;
  realRequireAuth = clerk.requireAuth;
}

export const clerkMiddleware = isDevMode ? fakeClerkMiddleware : realClerkMiddleware;
export const requireAuth = isDevMode ? fakeRequireAuth : realRequireAuth;

if (isDevMode) {
  console.log("[auth] Running in DEV MODE — Clerk auth is bypassed");
}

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
