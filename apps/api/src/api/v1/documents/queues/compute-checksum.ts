import { Queue } from "bullmq";
import { config } from "../../../../config/index.js";

export const computeChecksumQueue = new Queue<{ fileId: string }>("computeChecksum", {
  connection: { url: config.redisUrl },
});
