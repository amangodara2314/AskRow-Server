import { Response } from "express";

export type SuccessResponse<T> = {
  message: string;
  success: boolean;
  data: T;
};

function successResponse(
  res: Response,
  statusCode: number,
  data: unknown,
  message: string = "Success",
) {
  return res.status(statusCode).json({ success: true, message, data });
}

export { successResponse };
