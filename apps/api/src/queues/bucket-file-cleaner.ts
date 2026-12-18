import { Queue } from "bullmq";
import { queueConfig } from "./queue.config.js";

export const bucketFileCleaner = new Queue("bucketFileCleaner", queueConfig());
