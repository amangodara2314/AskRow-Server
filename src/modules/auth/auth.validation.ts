import * as z from "zod";

export const registerUserSchema = z.object({
  email: z.email("Invalid email address").trim(),
  name: z
    .string("Name must be a string")
    .trim()
    .min(3, "Name must be at least 3 characters long")
    .max(20, "Name must be at most 20 characters long")
    .regex(/^[a-zA-Z\s]+$/, "Name must only contain letters and spaces"),
  password: z
    .string("Password must be a string")
    .trim()
    .min(6, "Password must be at least 6 characters long")
    .max(20, "Password must be at most 20 characters long")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one lowercase letter, one uppercase letter, and one number",
    ),
});

export const registerUserRequest = z.object({
  body: registerUserSchema,
});

export type RegisterUserRequestBody = z.infer<typeof registerUserSchema>;

export const loginUserSchema = registerUserSchema.pick({
  email: true,
  password: true,
});

export const loginUserRequest = z.object({
  body: loginUserSchema,
});

export type LoginUserRequestBody = z.infer<typeof loginUserSchema>;

export const resendOtpSchema = z.object({
  email: z.email("Invalid email address").trim(),
});

export const resendOtpRequest = z.object({
  body: resendOtpSchema,
});

export type ResendOtpRequestBody = z.infer<typeof resendOtpSchema>;

export const verifyOtpSchema = z.object({
  email: z.email("Invalid email address").trim(),
  otp: z
    .string("OTP must be a string")
    .regex(/^\d{6}$/, "OTP must be a 6-digit number"),
});

export const verifyOtpRequest = z.object({
  body: verifyOtpSchema,
});

export type VerifyOtpRequestBody = z.infer<typeof verifyOtpSchema>;
