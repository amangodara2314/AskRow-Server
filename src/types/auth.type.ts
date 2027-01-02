import { UserDocument } from "../models/user.model.js";
import type { DocId } from "./db.types.js";

export type RegisterUserResponse = {
  isVerified: boolean;
  message: string;
};

export type GetMeResponse = Pick<
  UserDocument,
  "email" | "name" | "isVerified"
> & {
  _id: DocId;
};

export type SuccessfulLoginResponse = {
  accessToken: string;
  sessionId: string;
  message: string;
  expiresIn: string;
} & GetMeResponse;

export type LoginUserResponse = RegisterUserResponse | SuccessfulLoginResponse;
