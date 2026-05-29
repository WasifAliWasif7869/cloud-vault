import { S3Client } from "@aws-sdk/client-s3"
import { config } from "../config/index.js"

export const s3Client = new S3Client({
  endpoint: config.r2Endpoint,
  region: "auto",
  credentials: {
    accessKeyId: config.r2AccessKeyId,
    secretAccessKey: config.r2SecretAccessKey
  }
})
