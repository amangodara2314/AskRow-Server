import type { Request, Response } from "express";
import type { CreateDatabaseBody } from "./database.validation.js";
import databaseService from "./database.service.js";
import {
  type SuccessResponse,
  successResponse,
} from "../../utils/response-helpers.js";
import type { DatabaseDocument } from "../../models/database.model.js";

const createDatabase = async (
  req: Request<{}, SuccessResponse<DatabaseDocument>, CreateDatabaseBody>,
  res: Response<SuccessResponse<DatabaseDocument>>,
) => {
  const data = req.body;
  const userId = req.user.id;
  const result = await databaseService.createDatabase({ ...data, userId });

  return successResponse(res, 201, result, "Database created successfully");
};

export default { createDatabase };
