import mongoose from "mongoose";
import config from "../config";

let isConnected = false;

export async function connectDB(): Promise<boolean> {
  if (!config.mongoUri || config.mongoUri.trim() === "") {
    console.log("ℹ️ MONGODB_URI is not provided. Operating with high-performance in-memory multi-tenant storage.");
    isConnected = false;
    return false;
  }

  try {
    console.log("Mongo URI:", config.mongoUri);
    console.log("Mongoose Version:", mongoose.version);
    await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 4000,
    });
    isConnected = true;
    console.log("✅ MongoDB Connected successfully.");
    return true;
  } catch (error: any) {
    console.error("========== MONGODB ERROR ==========");
    console.error(error);
    console.error("==================================");

    isConnected = false;
    return false;
  }
}

export function isDbConnected(): boolean {
  return isConnected && mongoose.connection.readyState === 1;
}

export default { connectDB, isDbConnected };
