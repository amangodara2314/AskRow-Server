const mongoose = require("mongoose");

const encryptedConfigSchema = new mongoose.Schema(
  {
    ciphertext: {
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
      required: true,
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
      enum: ["postgresql", "mysql"],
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

databaseSchema.index({
  userId: 1,
  createdAt: -1,
});

const Database = mongoose.model("Database", databaseSchema);

module.exports = Database;
