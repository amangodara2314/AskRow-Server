import mongoose, { InferSchemaType } from "mongoose";

const ROLE = ["ASSISTANT", "USER"] as const;

const messageSchema = new mongoose.Schema({
  content: {
    type: String,
    trim: true,
    required: true,
  },
  role: {
    type: String,
    enum: ROLE,
    required: true,
  },
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Conversation",
    required: true,
  },
  sql: {
    type: String,
    required: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    required: false,
  },
});

messageSchema.index({ conversation: 1, createdAt: -1 });

const Message = mongoose.model("Message", messageSchema);

export type MessageDocument = InferSchemaType<typeof messageSchema>;

export default Message;
