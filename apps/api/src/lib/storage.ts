import type { Readable } from "node:stream";
import { Sha256 } from "@aws-crypto/sha256-js";
import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  ListPartsCommand,
  type Part,
  PutObjectCommand,
  S3Client,
  UploadPartCommand,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { SignatureV4 } from "@smithy/signature-v4";
import type { UploadedFile } from "express-fileupload";
import { fileTypeFromBuffer } from "file-type";
import { config } from "../config/index.js";
import { logger } from "../lib/logger.js";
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
const partSigner = new SignatureV4({
  service: "s3",
  region: "auto",
  credentials: {
    accessKeyId: config.r2AccessKeyId,
    secretAccessKey: config.r2SecretAccessKey,
  },
  sha256: Sha256,
  uriEscapePath: false,
  applyChecksum: false,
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
    Metadata: {
      [CHECKSUM_METADATA_KEY]: hash,
    },
  });
  return await s3Client.send(multiPartUpload);
};

export const signUploadPart = async ({
  bucketKey,
  uploadId,
  partNumber,
  sha256,
}: {
  bucketKey: string;
  uploadId: string;
  partNumber: number;
  sha256: string;
}) => {
  const presigned = new URL(
    await getSignedUrl(
      s3Client,
      new UploadPartCommand({
        Bucket: config.r2BucketName,
        Key: bucketKey,
        UploadId: uploadId,
        PartNumber: partNumber,
      }),
    ),
  );
  const query = { partNumber: String(partNumber), uploadId };
  const signed = await partSigner.sign({
    method: "PUT",
    protocol: presigned.protocol,
    hostname: presigned.hostname,
    path: presigned.pathname,
    query,
    headers: { host: presigned.host, "x-amz-content-sha256": sha256 },
  });
  const url = new URL(presigned.pathname, presigned.origin);
  url.search = new URLSearchParams(query).toString();
  const headers = Object.fromEntries(Object.entries(signed.headers).filter(([name]) => name !== "host"));
  return { partNumber, url: url.toString(), headers };
};

export const getUploadedParts = async ({ bucketKey, uploadId }: { uploadId: string; bucketKey: string }) => {
  const parts: Part[] = [];
  let marker: string | undefined;
  do {
    const page = await s3Client.send(
      new ListPartsCommand({
        Bucket: config.r2BucketName,
        UploadId: uploadId,
        Key: bucketKey,
        PartNumberMarker: marker,
      }),
    );
    parts.push(...(page.Parts ?? []));
    marker = page.IsTruncated ? page.NextPartNumberMarker : undefined;
  } while (marker);
  return parts.sort((a, b) => (a.PartNumber ?? 0) - (b.PartNumber ?? 0));
};

export const completeMultiPartUpload = async ({
  bucketKey,
  uploadId,
  parts,
}: {
  uploadId: string;
  bucketKey: string;
  parts: Part[];
}) => {
  return await s3Client.send(
    new CompleteMultipartUploadCommand({
      Bucket: config.r2BucketName,
      Key: bucketKey,
      UploadId: uploadId,
      MultipartUpload: {
        Parts: parts.map(({ PartNumber, ETag }) => ({ PartNumber, ETag })),
      },
    }),
  );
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
    logger.error({ err: error, key }, "Failed to detect mime type");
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
