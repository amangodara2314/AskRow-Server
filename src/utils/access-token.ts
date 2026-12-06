import jwt, { JwtPayload } from "jsonwebtoken";
import authConfig from "../config/auth.config.js";
import type { DocId } from "../types/index.js";

const secret = process.env.ACCESS_TOKEN_SECRET || "";
const expiresIn = authConfig.ACCESS_TOKEN_EXPIRY;

if (!secret) {
  throw new Error("ACCESS_TOKEN_SECRET is missing");
}

export type AccessTokenPayload = {
  userId: DocId;
  sessionId: DocId;
};

export function signAccessToken({ userId, sessionId }: AccessTokenPayload) {
  return jwt.sign({ userId, sessionId }, secret, {
    expiresIn: expiresIn as jwt.SignOptions["expiresIn"],
  });
}

export function validateAccessToken(token: string) {
  const decoded = jwt.verify(token, secret);
  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "string" ||
    typeof decoded.sessionId !== "string"
  ) {
    throw new Error("Invalid token payload");
  }

  return {
    userId: decoded.userId,
    sessionId: decoded.sessionId,
  };
}
