import { MessageDocument } from "../models/message.model.js";

export interface TokenEvent {
  event: "token";
  data: {
    content: string;
  };
}

export interface DoneEvent {
  event: "done";
  data: {
    conversationId: string;
    sql: string;
    message: MessageDocument;
  };
}

export type MessageStreamEvent = TokenEvent | DoneEvent;
