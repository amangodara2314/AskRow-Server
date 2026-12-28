import { HumanMessage } from "@langchain/core/messages";
import graph from "../../agent/graph.js";
import { MessageDocument } from "../../models/message.model.js";
import messageRepository from "./message.repository.js";
import { NotFoundError } from "../../errors/not-found.error.js";
import conversationRepository from "../conversation/conversation.repository.js";
import { Types } from "mongoose";
import databaseRepository from "../database/database.repository.js";

type Message = {
  conversation?: MessageDocument["conversation"];
  content: MessageDocument["content"];
  userId: string;
  databaseId?: string;
};

async function message(data: Message) {
  const { content, conversation, databaseId, userId } = data;

  let dbConversation;
  if (conversation) {
    dbConversation =
      await conversationRepository.getConversationById(conversation);
    if (!dbConversation) {
      throw new NotFoundError("Conversation");
    }
  } else if (databaseId) {
    const db = await databaseRepository.findDatabaseById(databaseId, ["_id"]);
    if (!db) {
      throw new NotFoundError("Database");
    }
    dbConversation = await conversationRepository.createConversation({
      userId: new Types.ObjectId(userId),
      databaseId: new Types.ObjectId(databaseId),
    });
  } else {
    throw new NotFoundError("Conversation or Database");
  }

  await messageRepository.createMessage({
    content,
    conversation: dbConversation._id,
    role: "USER",
  });

  const stream = await graph.stream(
    {
      messages: [new HumanMessage(content)],
      databaseId: dbConversation.databaseId.toString(),
    },
    {
      configurable: { thread_id: dbConversation._id.toString() },
      streamMode: ["messages", "updates"],
    },
  );
  return {
    stream,
    conversationId: dbConversation._id.toString(),
  };
}

export default { message };
