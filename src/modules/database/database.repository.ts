import Database, { DatabaseDocument } from "../../models/database.model.js";
import { DocId } from "../../types";

const createDatabase = async (data: DatabaseDocument) => {
  return await Database.create(data);
};

const findDatabaseById = async (id: DocId) => {
  return await Database.findById(id);
};

export default { createDatabase, findDatabaseById };
