import User, { UserDocument } from "../../models/user.model.js";
import type { DocId } from "../../types/db.types.js";

async function createUser(data: UserDocument) {
  return await User.create(data);
}

async function findUserById(id: string) {
  return await User.findById(id);
}

async function findUserByEmail(email: string) {
  return await User.findOne({ email });
}

async function updateUserById(id: DocId, data: Partial<UserDocument>) {
  return await User.findByIdAndUpdate(id, data);
}

export default {
  updateUserById,
  findUserByEmail,
  findUserById,
  createUser,
};
