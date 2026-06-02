import { Queue } from "bullmq";
import { config } from "../config/index.js";

export const driveFullSycQueue = new Queue("driveFullSync", {
  defaultJobOptions: {
    removeOnComplete: { count: 10 },
    removeOnFail: { count: 10 },
  },
  connection: { host: config.redisHost, port: config.redisPort },
});
