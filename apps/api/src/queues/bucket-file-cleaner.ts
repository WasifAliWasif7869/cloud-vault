import { Queue } from "bullmq";

export const bucketFileCleaner = new Queue("bucketFileCleaner");
