import Database, { DatabaseDocument } from "../../models/database.model.js";
import type { DatabaseFilters, DocId } from "../../types/index.js";

const createDatabase = async (data: DatabaseDocument) => {
  const db = await Database.create(data);
  return {
    name: db.name,
    _id: db._id,
    provider: db.provider,
    createdAt: db.createdAt,
  };
};

const findDatabaseById = async (id: DocId, select: string[] = [""]) => {
  console.log("findDatabaseById", id, select);
  return await Database.findById(id).select(select.join(" ")).lean();
};

const findDatabase = async (query: DatabaseFilters) => {
  return await Database.find(query)
    .select("name provider createdAt _id")
    .lean();
};

export default { createDatabase, findDatabaseById, findDatabase };
