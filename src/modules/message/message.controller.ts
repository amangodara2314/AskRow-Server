import { Request, Response } from "express";
import messageService from "./message.service";
import { successResponse } from "../../utils/response-helpers";
import { ValidationError } from "../../errors/validation.error";

const message = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ValidationError("User missing in request object");
  }

  const userId = req.user?.userId;

  const { content, conversation, databaseId } = req.body;

  const result = await messageService.message({
    content,
    conversation,
    databaseId,
    userId,
  });

  return successResponse(res, 201, result, "Success");
};

export default { message };
