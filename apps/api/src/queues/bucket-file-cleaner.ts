import { Queue } from "bullmq";
import { defaultQueueConfig } from "./queue.config.js";

export const bucketFileCleaner = new Queue("bucketFileCleaner", defaultQueueConfig);
