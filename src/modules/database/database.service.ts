import mongoose from "mongoose";
import { encrypt } from "../../utils/encryption.js";
import databaseRepository from "./database.repository.js";
import type { CreateDatabaseBody } from "./database.validation.js";
import type {
  DocId,
  DatabaseFilters,
  GetDatabasesQuery,
} from "../../types/index.js";
import {
  DATABASE_PROVIDERS,
  type DatabaseDocument,
} from "../../models/database.model.js";
import { NotFoundError } from "../../errors/not-found.error.js";
import { createAdapter } from "../../database/adapters/helper.adapter.js";
import { ConflictError } from "../../errors/conflict.error.js";

async function createDatabase(
  data: CreateDatabaseBody & { userId: DocId },
): Promise<Omit<DatabaseDocument, "encryptedConfig" | "userId">> {
  const { name, provider, userId, ...configuration } = data;
  const configJson = JSON.stringify(configuration);

  if (!DATABASE_PROVIDERS.includes(provider)) {
    throw new ConflictError(`Unsupported database provider: ${provider}`);
  }

  const adapter = await createAdapter({
    provider,
    config: configuration,
  });

  try {
    await adapter.connect();
  } catch (err) {
    console.log(err);
    throw new ConflictError(
      `Unable to connect to the database with the provided configuration.`,
    );
  } finally {
    await adapter.disconnect();
  }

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

async function getDatabaseById(id: DocId) {
  const database = await databaseRepository.findDatabaseById(id);
  if (!database) {
    throw new NotFoundError("database");
  }
  const { encryptedConfig, userId, __v, ...rest } = database;
  return rest;
}

export default { createDatabase, getDatabases, getDatabaseById };
