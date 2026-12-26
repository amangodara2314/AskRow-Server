import { Request, Response } from "express";
import messageService from "./message.service.js";
import { successResponse } from "../../utils/response-helpers.js";
import { ValidationError } from "../../errors/validation.error.js";
import messageRepository from "./message.repository.js";
import { Types } from "mongoose";

const message = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ValidationError("User missing in request object");
  }

  const userId = req.user?.userId;

  const { content, conversation, databaseId } = req.body;

  const { stream, conversationId } = await messageService.message({
    content,
    conversation,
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
    if (mode === "updates") {
      if (chunk.generateSql?.sql) {
        sql = chunk.generateSql.sql;
      }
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
          `event: token\ndata: ${JSON.stringify({
            content: token,
          })}\n\n`,
        );
      }
    }
  }

  const message = await messageRepository.createMessage({
    content: response,
    role: "ASSISTANT",
    sql,
    conversation: new Types.ObjectId(conversationId),
  });

  res.write(
    `event: done\ndata: ${JSON.stringify({
      conversationId,
      sql,
      message,
    })}\n\n`,
  );
};

export default { message };
