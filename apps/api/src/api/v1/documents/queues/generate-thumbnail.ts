import { Queue } from "bullmq";
import { config } from "../../../../config/index.js";

export const generateThumbnailQueue = new Queue<{ fileId: string }>("generateThumbnail", {
  connection: {
    host: config.redisHost,
    port: config.redisPort,
  },
});
