import { Request, Response } from "express";
import type {
  LoginUserRequest,
  LoginUserResponse,
  RegisterUserResponse,
} from "../../types/index.js";
import authService from "./auth.service.js";
import {
  SuccessResponse,
  successResponse,
} from "../../utils/response-helpers.js";
import { setCookie } from "../../utils/cookies.js";
import authConfig from "../../config/auth.config.js";
import type { RegisterUserRequestBody } from "./auth.validation.js";

const registerUser = async (
  req: Request<
    {},
    SuccessResponse<RegisterUserResponse>,
    RegisterUserRequestBody
  >,
  res: Response<SuccessResponse<RegisterUserResponse>>,
) => {
  const data = req.body;
  const { isVerified, message } = await authService.register(data);

  return successResponse(res, 201, { isVerified }, message);
};

const loginUser = async (
  req: Request<{}, SuccessResponse<LoginUserResponse>, LoginUserRequest>,
  res: Response<SuccessResponse<LoginUserResponse>>,
) => {
  const ipHash = req.ip;
  const userAgent = req.get("User-Agent");
  const { email, password } = req.body;
  const { message, ...result } = await authService.login({
    ipHash,
    userAgent,
    data: { email, password },
  });

  if ("refreshToken" in result) {
    const expiresAt = new Date(
      Date.now() + authConfig.SESSION_ABSOLUTE_EXPIRY_MS,
    );

    const { refreshToken, ...publicResult } = result;
    setCookie(res, refreshToken, expiresAt);

    return successResponse(res, 200, publicResult, message);
  }

  return successResponse(res, 200, result, message);
};

const verifyOtp = async (req: Request, res: Response) => {
  const ipHash = req.ip;
  const userAgent = req.get("User-Agent");
  const { email, otp } = req.body;
  const { accessToken, refreshToken, sessionId } = await authService.verifyOtp({
    ipHash,
    userAgent,
    email,
    otp,
  });

  const expiresAt = new Date(
    new Date().getTime() + authConfig.SESSION_ABSOLUTE_EXPIRY_MS,
  );

  setCookie(res, refreshToken, expiresAt);

  return successResponse(
    res,
    200,
    { accessToken, sessionId },
    "Otp verified successfully",
  );
};

export default { registerUser, loginUser, verifyOtp };
