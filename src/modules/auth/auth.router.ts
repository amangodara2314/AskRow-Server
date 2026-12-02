import express from "express";
import authController from "./auth.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { registerUserRequest } from "./auth.validation.js";

const authRouter = express.Router();

authRouter.post(
  "/register",
  validate(registerUserRequest),
  authController.registerUser,
);
authRouter.post("/login", authController.loginUser);
authRouter.post("/verify-otp", authController.verifyOtp);

export default authRouter;
