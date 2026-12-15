import type { Readable } from "node:stream";
import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  ListPartsCommand,
  PutObjectCommand,
  S3Client,
  UploadPartCommand,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { UploadedFile } from "express-fileupload";
import { fileTypeFromBuffer } from "file-type";
import { SIGNED_URL_MAX_DURATION } from "../config/constants.js";
import { config } from "../config/index.js";
import { generateUUID, tryFn } from "./global-functions.js";

export const BUCKET_PATHS = ["profile_pics"] as const;
const CHECKSUM_METADATA_KEY = "checksum-sha-256";

export const s3Client = new S3Client({
  endpoint: config.r2Endpoint,
  region: "auto",
  credentials: {
    accessKeyId: config.r2AccessKeyId,
    secretAccessKey: config.r2SecretAccessKey,
  },
});
export const uploadFileToBucket = async (file: UploadedFile, path: (typeof BUCKET_PATHS)[number] = "profile_pics") => {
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

export const deleteFolderFromBucket = async (prefix: string) => {
  let continuationToken: string | undefined;
  do {
    const page = await s3Client.send(
      new ListObjectsV2Command({
        Bucket: config.r2BucketName,
        Prefix: `${prefix}/`,
        ContinuationToken: continuationToken,
      }),
    );
    const objects = (page.Contents ?? []).flatMap(({ Key }) => (Key ? [{ Key }] : []));
    if (objects.length) {
      await s3Client.send(new DeleteObjectsCommand({ Bucket: config.r2BucketName, Delete: { Objects: objects } }));
    }
    continuationToken = page.NextContinuationToken;
  } while (continuationToken);
};

export const getFileText = async (key: string) => {
  const object = await getFileStream(key);
  if (!object.Body) throw new Error(`Failed to read ${key}`);
  return await object.Body.transformToString();
};

/**
 * Initiates a multipart upload and returns the generated `uploadId`.
 * The `uploadId` must be persisted and later used to presign each part and
 * to complete (or abort) the upload.
 */
export const createMultipartUpload = async (key: string, contentType?: string) => {
  const createCommand = new CreateMultipartUploadCommand({
    Bucket: config.r2BucketName,
    Key: key,
    ContentType: contentType,
  });
  const [error, result] = await tryFn(async () => {
    return await s3Client.send(createCommand);
  });
  if (error || !result?.UploadId) return null;
  return result.UploadId;
};

/**
 * Presigns a single `UploadPart` request for an in-progress multipart upload.
 * `partNumber` is 1-based, matching the part numbers the client uploads.
 */
export const generateUploadPartUrl = async (key: string, uploadId: string, partNumber: number) => {
  const uploadPart = new UploadPartCommand({
    Bucket: config.r2BucketName,
    Key: key,
    UploadId: uploadId,
    PartNumber: partNumber,
  });
  const [error, result] = await tryFn(async () => {
    return await getSignedUrl(s3Client, uploadPart);
  });
  if (error) return null;
  return result;
};

export const generateSignedUrl = async (key?: string | null, expiresIn?: number) => {
  if (!key) return null;
  const getObject = new GetObjectCommand({
    Bucket: config.r2BucketName,
    Key: key,
  });
  const [error, result] = await tryFn(async () => {
    return await getSignedUrl(s3Client, getObject, { expiresIn });
  });
  if (error) return null;
  return result;
};

export const generateMultiPartUpload = async ({
  bucketKey,
  hash,
  mimeType,
}: {
  bucketKey: string;
  hash: string;
  mimeType: string | null;
}) => {
  const multiPartUpload = new CreateMultipartUploadCommand({
    Bucket: config.r2BucketName,
    Key: bucketKey,
    ContentType: mimeType || undefined,
    // ChecksumType: "FULL_OBJECT",
    // ChecksumAlgorithm: "SHA256",
    Metadata: {
      [CHECKSUM_METADATA_KEY]: hash,
    },
  });
  return await s3Client.send(multiPartUpload);
};

export const generateMultipartSignedUrls = async ({
  bucketKey,
  partNumbers,
  uploadId,
}: {
  bucketKey: string;
  partNumbers: number[];
  uploadId: string;
}) => {
  const urlPromises = [];
  for (const partNumber of partNumbers) {
    const command = new UploadPartCommand({
      Bucket: config.r2BucketName,
      Key: bucketKey,
      PartNumber: partNumber,
      UploadId: uploadId,
    });

    urlPromises.push(getSignedUrl(s3Client, command, { expiresIn: SIGNED_URL_MAX_DURATION }));
  }
  return await Promise.all(urlPromises);
};

export const getUploadedParts = async ({ bucketKey, uploadId }: { uploadId: string; bucketKey: string }) => {
  const command = new ListPartsCommand({ Bucket: config.r2BucketName, UploadId: uploadId, Key: bucketKey });
  const list = await s3Client.send(command);
  return list.Parts;
};

export const completeMultiPartUpload = async ({
  bucketKey,
  uploadId,
  hash,
}: {
  uploadId: string;
  bucketKey: string;
  hash: string;
}) => {
  const parts = await getUploadedParts({ bucketKey, uploadId });
  if (!parts || parts.length === 0) return null;
  const sortedParts = parts?.sort((a, b) => a.PartNumber! - b.PartNumber!);
  const res = await s3Client.send(
    new CompleteMultipartUploadCommand({
      Bucket: config.r2BucketName,
      Key: bucketKey,
      UploadId: uploadId,
      // ChecksumSHA256: hash,
      // ChecksumType: "FULL_OBJECT",
      MultipartUpload: {
        Parts: sortedParts,
      },
    }),
  );
  return res;
};

export const abortMultiPartUpload = async ({ bucketKey, uploadId }: { bucketKey: string; uploadId: string }) => {
  const command = new AbortMultipartUploadCommand({
    Bucket: config.r2BucketName,
    Key: bucketKey,
    UploadId: uploadId,
  });
  return await s3Client.send(command);
};

export const getFileStream = async (key: string, range?: string) => {
  const command = new GetObjectCommand({
    Bucket: config.r2BucketName,
    Key: key,
    Range: range,
  });
  return await s3Client.send(command);
};

export const detectMimeTypeFromKey = async (key: string) => {
  const [error, mimeType] = await tryFn(async () => {
    const object = await getFileStream(key, "bytes=0-4100");
    const chunks: Buffer[] = [];
    for await (const chunk of object.Body as Readable) {
      chunks.push(chunk as Buffer);
    }
    const detected = await fileTypeFromBuffer(Buffer.concat(chunks));
    return detected?.mime ?? null;
  });
  if (error) {
    console.error(`Failed to detect mime type for ${key}:`, error);
    return null;
  }
  return mimeType;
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
