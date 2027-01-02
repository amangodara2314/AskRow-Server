import express from "express";
import authController from "./auth.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  loginUserRequest,
  registerUserRequest,
  resendOtpRequest,
  verifyOtpRequest,
} from "./auth.validation.js";
import authenticate from "../../middlewares/authenticate.middleware.js";

const authRouter = express.Router();

authRouter.post(
  "/register",
  validate(registerUserRequest),
  authController.registerUser,
);

authRouter.post("/login", validate(loginUserRequest), authController.loginUser);

authRouter.post(
  "/resend-otp",
  validate(resendOtpRequest),
  authController.resendOtp,
);

authRouter.post(
  "/verify-email",
  validate(verifyOtpRequest),
  authController.verifyEmail,
);

authRouter.post("/rotate-tokens", authController.rotateTokens);

authRouter.use(authenticate);

authRouter.get("/me", authController.getMe);

authRouter.post("/logout", authController.logout);

export default authRouter;
