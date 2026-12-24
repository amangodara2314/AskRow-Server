import Conversation, {
  ConversationDocument,
} from "../../models/conversation.model.js";
import { DocId } from "../../types/index.js";

type NewConversation = Omit<ConversationDocument, "createdAt" | "updatedAt">;

async function getConversationById(id: DocId) {
  return await Conversation.findById(id);
}

async function createConversation(data: NewConversation) {
  return await Conversation.create(data);
}

export default { getConversationById, createConversation };
