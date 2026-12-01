import express from "express";
import authController from "./auth.controller.js";

const authRouter = express.Router();

authRouter.post("/register", authController.registerUser);
authRouter.post("/login", authController.loginUser);
authRouter.post("/verify-otp", authController.verifyOtp);

export default authRouter;
