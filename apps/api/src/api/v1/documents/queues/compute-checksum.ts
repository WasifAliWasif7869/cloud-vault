import { Queue } from "bullmq";
import { queueConfig } from "../../../../queues/queue.config.js";

export const computeChecksumQueue = new Queue<{ fileId: string }>("computeChecksum", queueConfig());
