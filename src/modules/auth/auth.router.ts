import express from "express";
import authController from "./auth.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  loginUserRequest,
  registerUserRequest,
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
  "/verify-otp",
  validate(verifyOtpRequest),
  authController.verifyOtp,
);

authRouter.post("/rotate-tokens", authController.rotateTokens);

authRouter.get("/me", authenticate, authController.getMe);

export default authRouter;
