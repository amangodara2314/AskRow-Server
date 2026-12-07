import Database, { DatabaseDocument } from "../../models/database.model.js";
import type { DatabaseFilters, DocId } from "../../types/index.js";

const createDatabase = async (data: DatabaseDocument) => {
  return await Database.create(data);
};

const findDatabaseById = async (id: DocId) => {
  return await Database.findById(id).lean();
};

const findDatabase = async (query: DatabaseFilters) => {
  return await Database.find(query)
    .select("name provider createdAt _id")
    .lean();
};

export default { createDatabase, findDatabaseById, findDatabase };
