import * as z from "zod";
import { DATABASE_PROVIDERS } from "../../models/database.model.js";

const createDatabaseSchema = z.object({
  name: z
    .string("Name is required")
    .trim()
    .min(3, "Name must be at least 3 characters long")
    .max(100, "Name must be at most 100 characters long"),
  provider: z.enum(
    DATABASE_PROVIDERS,
    `Provider must be one of ${DATABASE_PROVIDERS.join(", ")}`,
  ),
  host: z
    .string("Host is required")
    .trim()
    .min(1, "Host must be at least 1 character long")
    .max(100, "Host must be at most 100 characters long"),
  port: z
    .number("Port is required and must be a number")
    .int("Port must be an integer")
    .positive("Port must be a positive number")
    .default(5432),
  user: z
    .string("user is required")
    .trim()
    .min(1, "user must be at least 1 character long")
    .max(100, "user must be at most 100 characters long"),
  database: z
    .string("database is required")
    .trim()
    .min(1, "database must be at least 1 character long")
    .max(500, "database must be at most 500 characters long"),
  password: z
    .string("Password is required")
    .trim()
    .min(1, "Password must be at least 1 character long")
    .max(150, "Password must be at most 150 characters long"),

  ssl: z.boolean("SSL must be a boolean").optional().default(true),
});

export type CreateDatabaseBody = z.infer<typeof createDatabaseSchema>;

export type DatabaseConfig = Omit<CreateDatabaseBody, "name" | "provider">;

export const createDatabaseRequest = z.object({
  body: createDatabaseSchema,
});

export type CreateDatabaseRequest = z.infer<typeof createDatabaseRequest>;

export const getDatabasesQuerySchema = z
  .object({
    name: z.string("Name must be string").trim().optional(),
    provider: z
      .enum(
        DATABASE_PROVIDERS,
        `Provider must be one of ${DATABASE_PROVIDERS.join(", ")}`,
      )
      .optional(),
  })
  .optional();

export const getDatabasesRequest = z.object({
  query: getDatabasesQuerySchema,
});
