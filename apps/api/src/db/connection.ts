import mongoose from "mongoose";
import { config } from "../config/index.js";
import { logger } from "../lib/logger.js";

export const connectToDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    logger.debug("Already connected to MongoDB");
    return;
  }
  try {
    await mongoose.connect(config.mongodbUri);

    const admin = mongoose.connection.db?.admin();
    if (!admin) throw new Error("Database handle unavailable after connecting");

    const { setName } = await admin.command({ hello: 1 });
    if (!setName) {
      logger.fatal(
        "Failed to connect to MongoDB: this is a standalone server, but transactions require a replica set. Start mongod with --replSet and run rs.initiate(), or use the mongo service in docker-compose.yml.",
      );
      process.exit(1);
    }

    logger.info({ replicaSet: setName }, "Connected to MongoDB");
  } catch (err) {
    logger.fatal({ err }, "Failed to connect to MongoDB");
    process.exit(1);
  }
};
