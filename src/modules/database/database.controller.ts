import type { Request, Response } from "express";
import type { CreateDatabaseBody } from "./database.validation.js";
import databaseService from "./database.service.js";
import {
  type SuccessResponse,
  successResponse,
} from "../../utils/response-helpers.js";
import type { DatabaseDocument } from "../../models/database.model.js";
import { AppError } from "../../errors/app.error.js";
import { ValidationError } from "../../errors/validation.error.js";

const createDatabase = async (
  req: Request<{}, SuccessResponse<DatabaseDocument>, CreateDatabaseBody>,
  res: Response<SuccessResponse<DatabaseDocument>>,
) => {
  const data = req.body;
  if (!req.user) {
    throw new ValidationError("User missing in request object");
  }
  const userId = req.user.userId;
  const result = await databaseService.createDatabase({ ...data, userId });

  return successResponse(res, 201, result, "Database created successfully");
};

export default { createDatabase };
