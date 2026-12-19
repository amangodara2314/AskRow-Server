import type { Request, Response } from "express";
import type { CreateDatabaseBody } from "./database.validation.js";
import databaseService from "./database.service.js";
import {
  type SuccessResponse,
  successResponse,
} from "../../utils/response-helpers.js";
import type { DatabaseDocument } from "../../models/database.model.js";
import { ValidationError } from "../../errors/validation.error.js";
import { GetDatabasesQuery } from "../../types/database.type.js";

const createDatabase = async (
  req: Request<
    {},
    SuccessResponse<Omit<DatabaseDocument, "encryptedConfig" | "userId">>,
    CreateDatabaseBody
  >,
  res: Response<
    SuccessResponse<Omit<DatabaseDocument, "encryptedConfig" | "userId">>
  >,
) => {
  const data = req.body;
  if (!req.user) {
    throw new ValidationError("User missing in request object");
  }
  const userId = req.user.userId;
  const result = await databaseService.createDatabase({ ...data, userId });

  return successResponse(res, 201, result, "Database created successfully");
};

const getDatabases = async (
  req: Request<
    {},
    SuccessResponse<Omit<DatabaseDocument, "encryptedConfig" | "userId">[]>,
    {},
    GetDatabasesQuery
  >,
  res: Response<
    SuccessResponse<Omit<DatabaseDocument, "encryptedConfig" | "userId">[]>
  >,
) => {
  if (!req.user) {
    throw new ValidationError("User missing in request object");
  }
  const userId = req.user.userId;
  const query = req.query;

  const result = await databaseService.getDatabases(userId, query);

  return successResponse(res, 200, result, "Databases retrieved successfully");
};

export default { createDatabase, getDatabases };
