import { Queue } from "bullmq";
import { config } from "../../../../config/index.js";
import type { DocumentsModelType } from "../../../../db/models/documents.model.js";

export const generateThumbnailQueue = new Queue<DocumentsModelType>("generateThumbnail", {
  connection: {
    host: config.redisHost,
    port: config.redisPort,
  },
});
