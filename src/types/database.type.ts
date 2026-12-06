import { DatabaseDocument } from "../models/database.model.js";

export type GetDatabasesQuery = Pick<DatabaseDocument, "name" | "provider">;

export type DatabaseFilters = {
  userId: string;
  name?: RegExp;
  provider?: GetDatabasesQuery["provider"];
};
