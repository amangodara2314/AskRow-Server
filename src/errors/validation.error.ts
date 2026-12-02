import { AppError, type ErrorDetails } from "./app.error.js";

export class ValidationError extends AppError {
  constructor(message = "Validation failed", details?: ErrorDetails) {
    super(message, 400, { code: "VALIDATION", ...details });
  }
}
