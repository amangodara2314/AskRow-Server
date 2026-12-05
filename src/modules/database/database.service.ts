import mongoose from "mongoose";
import { encrypt } from "../../utils/encryption.js";
import databaseRepository from "./database.repository.js";
import type { CreateDatabaseBody } from "./database.validation.js";
import { DocId } from "../../types/index.js";
import type { DatabaseDocument } from "../../models/database.model.js";

async function createDatabase(
  data: CreateDatabaseBody & { userId: DocId },
): Promise<DatabaseDocument> {
  const { name, provider, userId, ...configuration } = data;
  const configJson = JSON.stringify(configuration);

  const encryptedData = encrypt(configJson);

  const userObjectId = new mongoose.Types.ObjectId(userId);

  const database = await databaseRepository.createDatabase({
    name,
    provider,
    userId: userObjectId,
    encryptedConfig: encryptedData,
  });

  return database;
}

export default { createDatabase };
