import * as z from "zod";

const createDatabaseSchema = z.object({
  name: z
    .string("Name is required")
    .trim()
    .min(3, "Name must be at least 3 characters long")
    .max(100, "Name must be at most 100 characters long"),
  provider: z.enum(
    ["postgresql", "mysql"],
    "Provider must be either postgresql or mysql",
  ),
  host: z
    .string("Host is required")
    .trim()
    .min(1, "Host must be at least 1 character long")
    .max(100, "Host must be at most 100 characters long"),
  port: z
    .number("Port is required")
    .int("Port must be an integer")
    .positive("Port must be a positive number")
    .default(5432),
  username: z
    .string("Username is required")
    .trim()
    .min(1, "Username must be at least 1 character long")
    .max(100, "Username must be at most 100 characters long"),
  password: z
    .string("Password is required")
    .trim()
    .min(1, "Password must be at least 1 character long")
    .max(150, "Password must be at most 150 characters long"),
});

export type CreateDatabaseBody = z.infer<typeof createDatabaseSchema>;

export const createDatabaseRequest = z.object({
  body: createDatabaseSchema,
});

export type CreateDatabaseRequest = z.infer<typeof createDatabaseRequest>;
