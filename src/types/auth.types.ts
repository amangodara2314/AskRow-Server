import { UserDocument } from "../models/user.model.js";
import type { DocId } from "./db.types.js";

export type RegisterUserResponse = {
  isVerified: boolean;
  message: string;
};

export type LoginUserResponse =
  | RegisterUserResponse
  | {
      accessToken: string;
      refreshToken: string;
      sessionId: string;
      message: string;
    };

export type GetMeResponse = Pick<UserDocument, "email" | "name"> & {
  _id: DocId;
};
