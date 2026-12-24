import Message, { MessageDocument } from "../../models/message.model.js";

async function createMessage(data: MessageDocument) {
  return await Message.create(data);
}

async function getMessageById(id: string) {
  return await Message.findById(id);
}

export default { createMessage, getMessageById };
