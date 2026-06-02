import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { UploadedFile } from "express-fileupload";
import { config } from "../config/index.js";
import { generateUUID, tryFn } from "./global-functions.js";

export const BUCKET_PATHS = ["profile_pics"] as const;

export const s3Client = new S3Client({
  endpoint: config.r2Endpoint,
  region: "auto",
  credentials: {
    accessKeyId: config.r2AccessKeyId,
    secretAccessKey: config.r2SecretAccessKey,
  },
});
export const uploadFileToBucket = async (
  file: UploadedFile,
  path: (typeof BUCKET_PATHS)[number] = "profile_pics",
) => {
  const key = `${path}/${generateUUID()}-${file.name}`;
  const putObject = new PutObjectCommand({
    Bucket: config.r2BucketName,
    Key: key,
    Body: file.data,
    ContentType: file.mimetype,
  });
  const [error] = await tryFn(async () => {
    return await s3Client.send(putObject);
  });
  if (error) return false;
  return key;
};

export const deleteFileFromBucket = async (key: string) => {
  const deleteObject = new DeleteObjectCommand({
    Bucket: config.r2BucketName,
    Key: key,
  });
  return await s3Client.send(deleteObject);
};

export const generateSignedUrl = async (key: string) => {
  if (!key) return null;
  const getObject = new GetObjectCommand({
    Bucket: config.r2BucketName,
    Key: key,
  });
  const [error, result] = await tryFn(async () => {
    return await getSignedUrl(s3Client, getObject);
  });
  if (error) return null;
  return result;
};
