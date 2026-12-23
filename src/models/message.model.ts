import mongoose, { InferSchemaType } from "mongoose";

const ROLE = ["ASSISTANT", "USER"];

const messageSchema = new mongoose.Schema({
  content: {
    type: String,
    trim: true,
    required: true,
  },
  role: {
    enum: ROLE,
    required: true,
  },
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Conversation",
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
