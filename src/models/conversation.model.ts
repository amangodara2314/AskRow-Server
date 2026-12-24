import mongoose, { Query } from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    title: String,
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },
    databaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Database",
      required: true,
      immutable: true,
    },
  },
  {
    timestamps: true,
  },
);

conversationSchema.index({ userId: 1, createdAt: -1 });

function preventDatabaseIdUpdate(this: Query<unknown, unknown>) {
  const update = this.getUpdate() as Record<string, unknown> | null;
  if (!update) return;

  const isDirectUpdate = "databaseId" in update;
  const isOperatorUpdate =
    (update.$set &&
      typeof update.$set === "object" &&
      "databaseId" in update.$set) ||
    (update.$unset &&
      typeof update.$unset === "object" &&
      "databaseId" in update.$unset);

  if (isDirectUpdate || isOperatorUpdate) {
    throw new Error(
      "databaseId cannot be modified once a conversation is created.",
    );
  }
}

conversationSchema.pre(
  ["findOneAndUpdate", "updateOne", "updateMany"],
  preventDatabaseIdUpdate,
);

export type ConversationDocument = mongoose.InferSchemaType<
  typeof conversationSchema
>;

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;
