import mongoose from "mongoose";
import { config } from "../config/index.js";

export const connectToDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    console.log("Already connected to DB");
    return;
  }
  try {
    await mongoose.connect(config.mongodbUri);
    console.log("Successfully connected to DB");
  } catch (err) {
    console.error("Failed to connect to DB", err);
    process.exit(1);
  }
};
