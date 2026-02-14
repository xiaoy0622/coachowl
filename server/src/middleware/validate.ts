import { Request, Response, NextFunction } from "express";
import { AppError } from "./error-handler";

type Schema = {
  [key: string]: {
    type: "string" | "number" | "boolean";
    required?: boolean;
  };
};

export function validateBody(schema: Schema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const errors: string[] = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      if (rules.required && (value === undefined || value === null || value === "")) {
        errors.push(`${field} is required`);
        continue;
      }

      if (value !== undefined && value !== null && typeof value !== rules.type) {
        errors.push(`${field} must be a ${rules.type}`);
      }
    }

    if (errors.length > 0) {
      throw new AppError(400, errors.join(", "));
    }

    next();
  };
}
