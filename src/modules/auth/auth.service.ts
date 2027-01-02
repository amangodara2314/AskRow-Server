import mongoose from "mongoose";
import { AppError } from "../../errors/app.error.js";
import { UnauthorizedError } from "../../errors/auth.error.js";
import { ConflictError } from "../../errors/conflict.error.js";
import { NotFoundError } from "../../errors/not-found.error.js";
import { UserDocument } from "../../models/user.model.js";
import { enqueueEmailJob } from "../../queues/email.queue.js";
import type { DocId } from "../../types/db.types.js";
import { hashPassword } from "../../utils/password.js";
import authRepository from "./auth.repository.js";
import otpService from "./otp.service.js";
import { createSession } from "./session.service.js";
import sessionRepository from "./session.repository.js";

async function register(data: UserDocument) {
  const { email, name, password } = data;
  const existingUser = await authRepository.findUserByEmail(email);

  if (existingUser && existingUser.isVerified)
    throw new ConflictError("Email already exists. Try logging in");

  if (existingUser && !existingUser.isVerified) {
    const { otp } = await otpService.issueOtp(existingUser.email);
    await enqueueEmailJob({
      jobType: "email-verification",
      to: existingUser.email,
      name: existingUser.name,
      otp,
    });

    return {
      isVerified: false,
      message:
        "Verification otp has been sent to your mail. Please check your inbox",
    };
  }

  const hashedPassword = hashPassword(password);

  const user = await authRepository.createUser({
    email,
    name,
    password: hashedPassword,
  });

  const { otp } = await otpService.issueOtp(email);

  await enqueueEmailJob({
    jobType: "email-verification",
    to: user.email,
    name: user.name,
    otp,
  });

  return {
    isVerified: false,
    message:
      "Account successfully created. Please verify your account using the otp sent to your email.",
  };
}

async function login({
  ipHash,
  userAgent,
  data,
}: {
  ipHash?: string;
  userAgent?: string;
  data: Omit<UserDocument, "name">;
}) {
  const { email, password } = data;

  const user = await authRepository.findUserByEmail(email, ["+password -__v"]);

  if (!user) {
    throw new NotFoundError("Invalid email or password");
  }

  if (user && !user.isVerified) {
    const { otp } = await otpService.issueOtp(user.email);
    await enqueueEmailJob({
      jobType: "email-verification",
      to: user.email,
      name: user.name,
      otp,
    });

    return {
      isVerified: false,
      message:
        "Verification otp has been sent to your mail. Please check your inbox",
    };
  }

  const hashedPassword = hashPassword(password);

  if (user.password !== hashedPassword) {
    throw new AppError("Invalid email or password", 401);
  }
  const result = await createSession({
    userId: user._id,
    ipHash,
    userAgent,
  });

  return { ...result, ...user, message: "Login successful" };
}

async function verifyOtp({
  email,
  otp,
  ipHash,
  userAgent,
}: {
  ipHash?: string;
  userAgent?: string;
  email: string;
  otp: string;
}) {
  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw new NotFoundError("Invalid Email");
  }

  if (user.isVerified) {
    throw new ConflictError("Email already verified. Try logging in");
  }

  const { verified } = await otpService.verifyOtp(email, otp);

  if (!verified) {
    throw new ConflictError("Incorrect otp. Please try again");
  }

  await authRepository.updateUserById(user._id, { isVerified: true });

  return await createSession({ userId: user._id, ipHash, userAgent });
}

async function resendOtp(email: string) {
  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw new NotFoundError("Invalid Email");
  }

  if (user.isVerified) {
    throw new ConflictError("Email already verified. Try logging in");
  }

  const { otp } = await otpService.issueOtp(user.email);

  await enqueueEmailJob({
    jobType: "email-verification",
    to: user.email,
    name: user.name,
    otp,
  });

  return "Verification otp has been sent to your mail. Please check your inbox";
}

async function getUser(userId: DocId) {
  const user = await authRepository.findUserById(userId, ["-__v"]);

  if (!user) throw new UnauthorizedError("User not found. Please login again");

  const { password, ...rest } = user;

  return rest;
}

async function logout(userId: DocId, sessionId: string) {
  const user = await authRepository.findUserById(userId, ["_id"]);
  if (!user) throw new UnauthorizedError("User not found. Please login again");
  const now = new Date();

  await mongoose.connection.transaction(async (session) => {
    await sessionRepository.revokeSession(
      sessionId,
      "session_expired",
      now,
      session,
    );
  });

  return true;
}

export default {
  register,
  login,
  verifyOtp,
  resendOtp,
  getUser,
  logout,
};
