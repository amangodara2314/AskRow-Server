import * as z from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const createMessageBody = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Content is required")
    .max(2000, "Content must be less than 2000 characters"),
  conversation: z
    .string()
    .regex(objectIdRegex, "Invalid conversation ID")
    .optional(),
  databaseId: z.string().regex(objectIdRegex, "Invalid database ID").optional(),
});

export const createMessage = z.object({
  body: createMessageBody,
});

export type CreateMessageRequestBody = z.infer<typeof createMessageBody>;
