import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase(): Promise<void> {
  // Atlas negotiates TLS automatically for mongodb+srv connection strings.
  // A bounded selection timeout makes failed Railway deployments surface quickly.
  await mongoose.connect(env.MONGODB_URI, {
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 15_000,
  });
  console.log("MongoDB connected");
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}

export function databaseIsReady(): boolean {
  return mongoose.connection.readyState === 1;
}
