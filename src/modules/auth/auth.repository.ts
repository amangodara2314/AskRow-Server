import User, { UserDocument } from "../../models/user.model.js";
import type { DocId } from "../../types/db.types.js";

async function createUser(data: UserDocument) {
  return await User.create(data);
}

async function findUserById(id: DocId, select: string[] = []) {
  return await User.findById(id).select(select.join(" ")).lean();
}

async function findUserByEmail(email: string, select: string[] = []) {
  return await User.findOne({ email }).select(select.join(" ")).lean();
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
