import databaseRepository from "../../modules/database/database.repository.js";
import { decrypt } from "../../utils/encryption.js";
import { MySQLAdapter, MySQLConfig } from "./mysql.adapter.js";
import { PostgresAdapter, type PostgresConfig } from "./postgres.adapter.js";
import { DatabaseAdapter } from "../types/db.interface.js";
import { NotFoundError } from "../../errors/not-found.error.js";
import { DatabaseConfig } from "../../modules/database/database.validation.js";

export type ConnectionRecord =
  | { provider: "postgres"; config: PostgresConfig }
  | { provider: "mysql"; config: MySQLConfig };

export async function loadDatabase(
  databaseId: string,
): Promise<ConnectionRecord> {
  const database = await databaseRepository.findDatabaseById(databaseId, [
    "+encryptedConfig",
  ]);
  if (!database) {
    throw new NotFoundError("database");
  }
  const { encryptedConfig, provider } = database;
  const decrypted = decrypt(encryptedConfig);
  const dbConfig: DatabaseConfig = JSON.parse(decrypted);

  const config = { ...dbConfig, ssl: true };

  switch (provider) {
    case "postgres":
      return { provider, config };
    case "mysql":
      return { provider, config };
    default: {
      throw new Error(
        `Unsupported database provider: ${String(provider)}`,
      );
    }
  }
}

export async function createAdapter(
  record: ConnectionRecord,
): Promise<DatabaseAdapter> {
  switch (record.provider) {
    case "postgres":
      return new PostgresAdapter(record.config);
    case "mysql":
      return new MySQLAdapter(record.config);
    default: {
      const exhaustive: never = record;
      throw new Error(
        `Unsupported database provider: ${JSON.stringify(exhaustive)}`,
      );
    }
  }
}
