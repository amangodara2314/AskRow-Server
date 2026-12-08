import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/app.error.js";
import { validateAccessToken } from "../utils/access-token.js";

async function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError("Access denied. Token missing or malformed.", 401);
  }
  const token = authHeader.startsWith("Bearer")
    ? authHeader.split(" ")[1]
    : authHeader;

  try {
    const decoded = validateAccessToken(token);

    req.user = { ...decoded, token };
    next();
  } catch (err) {
    throw new AppError("Invalid or expired token.", 401);
  }
}

export default authenticate;
