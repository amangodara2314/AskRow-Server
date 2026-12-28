import { Request, Response } from "express";
import messageService from "./message.service.js";
import { ValidationError } from "../../errors/validation.error.js";
import messageRepository from "./message.repository.js";
import { Types } from "mongoose";
import { CreateMessageRequestBody } from "./message.validation.js";
import type { MessageStreamEvent } from "../../types/index.js";

const formatSSE = (payload: MessageStreamEvent): string => {
  return `event: ${payload.event}\ndata: ${JSON.stringify(payload.data)}\n\n`;
};

const message = async (
  req: Request<{}, {}, CreateMessageRequestBody>,
  res: Response,
) => {
  if (!req.user) {
    throw new ValidationError("User missing in request object");
  }

  const userId = req.user.userId;
  const { content, conversation, databaseId } = req.body;

  const { stream, conversationId } = await messageService.message({
    content,
    conversation: conversation ? new Types.ObjectId(conversation) : undefined,
    databaseId,
    userId,
  });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  let sql = "";
  let response = "";

  for await (const [mode, chunk] of stream) {
    if (mode === "updates" && chunk.generateSql?.sql) {
      sql = chunk.generateSql.sql;
    }

    if (mode === "messages") {
      const [messageChunk, metadata] = chunk;
      if (
        ["classifyIntent", "answer", "giveUp"].includes(metadata.langgraph_node)
      ) {
        const token =
          typeof messageChunk.content === "string" ? messageChunk.content : "";
        if (!token) continue;

        response += token;
        res.write(
          formatSSE({
            event: "token",
            data: { content: token },
          }),
        );
      }
    }
  }

  const savedMessage = await messageRepository.createMessage({
    content: response,
    role: "ASSISTANT",
    sql,
    conversation: new Types.ObjectId(conversationId),
  });

  res.end(
    formatSSE({
      event: "done",
      data: {
        conversationId,
        sql,
        message: savedMessage,
      },
    }),
  );
};

export default { message };
