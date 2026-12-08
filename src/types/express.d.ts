import type { AccessTokenPayload } from "../utils/access-token.js";

declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload & { token?: string };
    }
  }
}

export {};
