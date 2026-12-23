import Message, { MessageDocument } from "../../models/message.model.js";

async function createMessage(data: MessageDocument) {
  return await Message.create(data);
}

export default { createMessage };
