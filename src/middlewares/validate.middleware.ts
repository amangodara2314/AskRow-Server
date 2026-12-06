import { NextFunction, Request, Response } from "express";
import * as z from "zod";
import { ValidationError } from "../errors/validation.error.js";

export function validate<T extends z.ZodType>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    const validated = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    if (!validated.success) {
      const details = validated.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));

      return next(new ValidationError("Validation failed", { details }));
    }

    return next();
  };
}
