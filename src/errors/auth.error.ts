import { AppError, ErrorDetails } from "./app.error.js";

export class UnauthorizedError extends AppError {
  constructor(message = "You are not unauthorized", details?: ErrorDetails) {
    super(message, 401, { code: "UNAUTHORIZED", ...details });
  }
}
