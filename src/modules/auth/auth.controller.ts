import { Request, Response } from "express";
import type {
  LoginUserRequest,
  LoginUserResponse,
  RegisterUserRequest,
  RegisterUserResponse,
} from "../../types/index.js";
import authService from "./auth.service.js";
import {
  SuccessResponse,
  successResponse,
} from "../../utils/response-helpers.js";

const registerUser = async (
  req: Request<{}, SuccessResponse<RegisterUserResponse>, RegisterUserRequest>,
  res: Response<SuccessResponse<RegisterUserResponse>>,
) => {
  const data = req.body;
  const result = await authService.register(data);
  return successResponse(res, 201, null, result.message);
};

const loginUser = async (
  req: Request<{}, SuccessResponse<LoginUserResponse>, LoginUserRequest>,
  res: Response<SuccessResponse<LoginUserResponse>>,
) => {
  const ipHash = req.ip;
  const userAgent = req.get("User-Agent");
  const { email, password } = req.body;
  const result = await authService.login({
    ipHash,
    userAgent,
    data: { email, password },
  });
  return successResponse(res, 200, result, result.message);
};
export default { registerUser, loginUser };
