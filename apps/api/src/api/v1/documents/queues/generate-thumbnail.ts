import { Queue } from "bullmq";
import { queueConfig } from "../../../../queues/queue.config.js";

export const generateThumbnailQueue = new Queue<{ fileId: string }>("generateThumbnail", queueConfig());
