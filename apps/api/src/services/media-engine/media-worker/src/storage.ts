import { createReadStream } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import type { Readable } from "node:stream";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { config } from "./config.ts";

const SIGNED_URL_TTL_SECONDS = 6 * 60 * 60;

const s3Client = new S3Client({
  endpoint: config.r2Endpoint,
  region: "auto",
  credentials: {
    accessKeyId: config.r2AccessKeyId,
    secretAccessKey: config.r2SecretAccessKey,
  },
});

export const generateSignedUrl = async (key: string) => {
  const getObject = new GetObjectCommand({ Bucket: config.r2BucketName, Key: key });
  return await getSignedUrl(s3Client, getObject, { expiresIn: SIGNED_URL_TTL_SECONDS });
};

export const getFileStream = async (key: string) => {
  const response = await s3Client.send(new GetObjectCommand({ Bucket: config.r2BucketName, Key: key }));
  if (!response.Body) throw new Error(`Failed to retrieve ${key}`);
  return response.Body as Readable;
};

export const uploadFileWithStream = async (key: string, stream: Readable, contentType?: string) => {
  const putObject = new Upload({
    client: s3Client,
    params: {
      Bucket: config.r2BucketName,
      Key: key,
      Body: stream,
      ContentType: contentType,
    },
  });
  return await putObject.done();
};

const CONTENT_TYPES: Record<string, string> = {
  ".m3u8": "application/vnd.apple.mpegurl",
  ".ts": "video/mp2t",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".vtt": "text/vtt",
};
const UPLOAD_CONCURRENCY = 8;

export const uploadDirectory = async (directory: string, prefix: string) => {
  const files = (await readdir(directory, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(directory, path.join(entry.parentPath, entry.name)));

  const queue = [...files];
  const uploadNext = async (): Promise<void> => {
    const file = queue.shift();
    if (!file) return;
    const key = `${prefix}/${file.split(path.sep).join("/")}`;
    await uploadFileWithStream(key, createReadStream(path.join(directory, file)), CONTENT_TYPES[path.extname(file)]);
    await uploadNext();
  };
  await Promise.all(Array.from({ length: UPLOAD_CONCURRENCY }, uploadNext));
};
