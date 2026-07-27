import { isDbConnected } from "../config/db";
import { getMemoryMockUsers } from "./memoryDb";
import { MockUser } from "../utils/seedData";

// Dynamic UserModel for database mode if MongoDB is connected
import mongoose, { Schema } from "mongoose";

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true },
  businessId: { type: String, required: true },
  name: { type: String, required: true },
});

let UserModel: any;
try {
  UserModel = mongoose.model("User");
} catch {
  UserModel = mongoose.model("User", UserSchema);
}

export async function findUserByUsername(username: string): Promise<MockUser | null> {
  if (isDbConnected()) {
    // Check MongoDB first
    const dbUser = await UserModel.findOne({ username });
    if (dbUser) {
      return dbUser.toObject();
    }
    // Fallback to memory seed users during first startup or if not saved
    const memoryUser = getMemoryMockUsers().find((u) => u.username === username);
    if (memoryUser) {
      // Sync to database
      await UserModel.create(memoryUser).catch(() => {});
      return memoryUser;
    }
    return null;
  } else {
    return getMemoryMockUsers().find((u) => u.username === username) || null;
  }
}

export async function registerNewUser(user: MockUser) {
  if (isDbConnected()) {
    await UserModel.create(user);
  }
  // Always update memory store too so everything is synchronous
  const memoryUsers = getMemoryMockUsers();
  memoryUsers.push(user);
}
