import mongoose from "mongoose";
import { config } from "../config/index.js";

export const connectToDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    console.log("Already connected to DB");
    return;
  }
  try {
    await mongoose.connect(config.mongodbUri);

    const admin = mongoose.connection.db?.admin();
    if (!admin) throw new Error("Database handle unavailable after connecting");

    const { setName } = await admin.command({ hello: 1 });
    if (!setName) {
      console.error(
        "Failed to connect to DB: this is a standalone server, but transactions require a replica set. Start mongod with --replSet and run rs.initiate(), or use the mongo service in docker-compose.yml.",
      );
      process.exit(1);
    }

    console.log(`Successfully connected to DB (replica set "${setName}")`);
  } catch (err) {
    console.error("Failed to connect to DB", err);
    process.exit(1);
  }
};
