import { AppError, ErrorDetails } from "./app.error.js";

export class ForbiddenError extends AppError {
  constructor(
    message = "You are not allowed to perform this action",
    details?: ErrorDetails,
  ) {
    super(message, 403, { code: "UNAUTHORIZED", ...details });
  }
}
