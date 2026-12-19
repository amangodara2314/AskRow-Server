import mongoose, { InferSchemaType } from "mongoose";

export const DATABASE_PROVIDERS = ["postgres", "mysql"] as const;

const encryptedConfigSchema = new mongoose.Schema(
  {
    cipherText: {
      type: String,
      required: true,
    },

    iv: {
      type: String,
      required: true,
    },

    authTag: {
      type: String,
      required: true,
    },

    keyVersion: {
      type: Number,
      required: false,
      default: 1,
    },
  },
  {
    _id: false,
  },
);

const databaseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    provider: {
      type: String,
      enum: DATABASE_PROVIDERS,
      required: true,
    },

    encryptedConfig: {
      type: encryptedConfigSchema,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

databaseSchema.index({ name: 1, provider: -1 });

databaseSchema.index({
  userId: 1,
  createdAt: -1,
});

const Database = mongoose.model("Database", databaseSchema);

export type DatabaseDocument = Pick<
  InferSchemaType<typeof databaseSchema>,
  "name" | "provider" | "userId" | "encryptedConfig"
>;

export default Database;
