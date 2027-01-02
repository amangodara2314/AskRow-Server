import { Request, Response } from "express";
import type {
  GetMeResponse,
  LoginUserResponse,
  RegisterUserResponse,
  SuccessfulLoginResponse,
} from "../../types/index.js";
import authService from "./auth.service.js";
import {
  SuccessResponse,
  successResponse,
} from "../../utils/response-helpers.js";
import { setCookie } from "../../utils/cookies.js";
import authConfig from "../../config/auth.config.js";
import type {
  LoginUserRequestBody,
  RegisterUserRequestBody,
  ResendOtpRequestBody,
  VerifyOtpRequestBody,
} from "./auth.validation.js";
import { ValidationError } from "../../errors/validation.error.js";
import { rotateRefreshToken } from "./session.service.js";

const expiresIn = authConfig.ACCESS_TOKEN_EXPIRY;

const setRefreshToken = (res: Response, token: string) => {
  const expiresAt = new Date(
    Date.now() + authConfig.SESSION_ABSOLUTE_EXPIRY_MS,
  );

  setCookie(res, token, expiresAt);
};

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
  req: Request<{}, SuccessResponse<LoginUserResponse>, LoginUserRequestBody>,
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
    const { refreshToken, ...publicResult } = result;
    setRefreshToken(res, refreshToken);
    return successResponse(res, 200, { ...publicResult, expiresIn }, message);
  }

  return successResponse(res, 200, result, message);
};

const verifyEmail = async (
  req: Request<
    {},
    SuccessResponse<
      Pick<SuccessfulLoginResponse, "accessToken" | "sessionId" | "expiresIn">
    >,
    VerifyOtpRequestBody
  >,
  res: Response<
    SuccessResponse<
      Pick<SuccessfulLoginResponse, "accessToken" | "sessionId" | "expiresIn">
    >
  >,
) => {
  const ipHash = req.ip;
  const userAgent = req.get("User-Agent");
  const { email, otp } = req.body;

  const { accessToken, refreshToken, sessionId } = await authService.verifyOtp({
    ipHash,
    userAgent,
    email,
    otp,
  });

  setRefreshToken(res, refreshToken);

  return successResponse(
    res,
    200,
    { accessToken, sessionId, expiresIn },
    "Email verified successfully",
  );
};

const resendOtp = async (
  req: Request<{}, SuccessResponse<null>, ResendOtpRequestBody>,
  res: Response<SuccessResponse<null>>,
) => {
  const { email } = req.body;
  const message = await authService.resendOtp(email);

  return successResponse(res, 200, null, message);
};

const rotateTokens = async (
  req: Request,
  res: Response<SuccessResponse<{ accessToken: string; expiresIn: string }>>,
) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    throw new ValidationError("Refresh token is missing");
  }
  const { accessToken, refreshToken } = await rotateRefreshToken(token);

  setRefreshToken(res, refreshToken);

  return successResponse(
    res,
    200,
    { accessToken, expiresIn },
    "Tokens rotated successfully",
  );
};

const getMe = async (
  req: Request,
  res: Response<SuccessResponse<GetMeResponse>>,
) => {
  if (!req.user) {
    throw new ValidationError("User missing in request object");
  }
  const id = req.user.userId;
  const result = await authService.getUser(id);

  return successResponse(res, 200, result, "User found.");
};

const logout = async (req: Request, res: Response<SuccessResponse<null>>) => {
  if (!req.user) {
    throw new ValidationError("User missing in request object");
  }
  const id = req.user.userId;
  const sessionId = req.user.sessionId;

  await authService.logout(id, sessionId);

  return successResponse(res, 200, null, "Logout successful.");
};

export default {
  registerUser,
  loginUser,
  verifyEmail,
  resendOtp,
  rotateTokens,
  getMe,
  logout,
};
