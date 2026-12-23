import { UserDocument } from "../models/user.model.js";
import type { DocId } from "./db.types.js";

export type RegisterUserResponse = {
  isVerified: boolean;
  message: string;
};

export type SuccessfulLoginResponse = {
  accessToken: string;
  refreshToken: string;
  sessionId: string;
  message: string;
};

export type LoginUserResponse = RegisterUserResponse | SuccessfulLoginResponse;

export type GetMeResponse = Pick<UserDocument, "email" | "name"> & {
  _id: DocId;
};
