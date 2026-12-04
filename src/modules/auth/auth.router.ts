import express from "express";
import authController from "./auth.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  loginUserRequest,
  registerUserRequest,
  verifyOtpRequest,
} from "./auth.validation.js";

const authRouter = express.Router();

authRouter.post(
  "/register",
  validate(registerUserRequest),
  authController.registerUser,
);

authRouter.post("/login", validate(loginUserRequest), authController.loginUser);

authRouter.post(
  "/verify-otp",
  validate(verifyOtpRequest),
  authController.verifyOtp,
);
authRouter.post("/rotate-tokens", authController.rotateTokens);

export default authRouter;
