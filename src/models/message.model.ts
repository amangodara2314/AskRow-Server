import mongoose from "mongoose";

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
