import mongoose from "mongoose";
import { encrypt } from "../../utils/encryption.js";
import databaseRepository from "./database.repository.js";
import type { CreateDatabaseBody } from "./database.validation.js";
import type {
  DocId,
  DatabaseFilters,
  GetDatabasesQuery,
} from "../../types/index.js";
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

async function getDatabases(userId: string, query: GetDatabasesQuery) {
  const filters: DatabaseFilters = {
    userId: userId,
  };

  if (query.name) {
    filters.name = new RegExp(
      query.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
  }
  if (query.provider) {
    filters.provider = query.provider;
  }

  const databases = await databaseRepository.findDatabase(filters);

  return databases;
}

export default { createDatabase, getDatabases };
