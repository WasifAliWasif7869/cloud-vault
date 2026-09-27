import { createHmac, timingSafeEqual } from "node:crypto";
import type { Readable } from "node:stream";
import { crc32 } from "node:zlib";
import { config } from "../../../config/index.js";
import DocumentsModel from "../../../db/models/documents.model.js";
import FileModel from "../../../db/models/file.model.js";
import { AppError } from "../../../lib/app-error.js";
import { getFileStream } from "../../../lib/storage.js";
import type { ZipLayoutEntry } from "../../../lib/zip-layout.js";
import { createDriveClientForConnector, getOwnedDriveConnector } from "../integrations/drive.shared.js";
import { streamDriveFile } from "../integrations/use-cases/stream-drive-file.js";

export const ZIP_PLAN_VERSION = 1;

export type ZipPlanEntry = [
  path: string,
  isDirectory: 0 | 1,
  documentId: string,
  size: number,
  crc32: number,
  modifiedAt: number,
  pin: string,
];

export interface ZipPlan {
  v: typeof ZIP_PLAN_VERSION;
  u: string;
  iat: number;
  n: string;
  e: ZipPlanEntry[];
}

export const signZipPlan = (plan: string) =>
  createHmac("sha256", config.zipPlanSecret).update(plan).digest("base64url");

export const readSignedZipPlan = (plan: string, signature: string, userId: string): ZipPlan => {
  const expected = Buffer.from(signZipPlan(plan));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    throw AppError.forbidden("This ZIP download is invalid. Start it again.");
  }
  const parsed = JSON.parse(plan) as ZipPlan;
  if (parsed.v !== ZIP_PLAN_VERSION || parsed.u !== userId) {
    throw AppError.forbidden("This ZIP download is invalid. Start it again.");
  }
  return parsed;
};

export const toLayoutEntries = (plan: ZipPlan): ZipLayoutEntry[] =>
  plan.e.map(([path, isDirectory, , size, crc, modifiedAt]) => ({
    path,
    isDirectory: isDirectory === 1,
    size,
    crc32: crc,
    modifiedAt,
  }));

export const uploadedPin = (fileId: string) => `f:${fileId}`;
export const drivePin = (md5: string) => `d:${md5}`;

export const crc32OfStream = async (stream: Readable, onBytes?: (bytes: number) => void) => {
  let value = 0;
  for await (const chunk of stream) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array);
    value = crc32(buffer, value);
    onBytes?.(buffer.length);
  }
  return value >>> 0;
};

export const computeStoredFileCrc32 = async (fileId: string, onBytes?: (bytes: number) => void) => {
  const file = await FileModel.findById(fileId).select("bucketKey crc32").lean();
  if (!file) return null;
  if (file.crc32 != null) return file.crc32;
  const object = await getFileStream(file.bucketKey);
  const value = await crc32OfStream(object.Body as Readable, onBytes);
  await FileModel.updateOne({ _id: fileId }, { $set: { crc32: value } });
  return value;
};

export const resolveDriveChecksum = async ({
  userId,
  connectorId,
  documentId,
  onBytes,
}: {
  userId: string;
  connectorId: string;
  documentId: string;
  onBytes?: (bytes: number) => void;
}) => {
  const doc = await DocumentsModel.findOne({ userId, documentId }).select("meta").lean();
  const meta = (doc?.meta ?? {}) as Record<string, unknown>;
  let md5 = typeof meta.md5 === "string" ? meta.md5 : null;

  if (!md5) {
    const connector = await getOwnedDriveConnector(userId, connectorId);
    const { data } = await createDriveClientForConnector(connector).files.get({
      fileId: documentId,
      fields: "md5Checksum",
    });
    md5 = data.md5Checksum ?? null;
    if (!md5) throw AppError.badRequest("A Google Drive file in this selection can't be added to a ZIP");
    await DocumentsModel.updateOne({ userId, documentId }, { $set: { "meta.md5": md5 } });
  }

  if (typeof meta.crc32 === "number" && meta.crc32Md5 === md5) {
    return { crc: meta.crc32, pin: drivePin(md5) };
  }

  const { stream } = await streamDriveFile({ userId, connectorId, fileId: documentId });
  const crc = await crc32OfStream(stream, onBytes);
  await DocumentsModel.updateOne({ userId, documentId }, { $set: { "meta.crc32": crc, "meta.crc32Md5": md5 } });
  return { crc, pin: drivePin(md5) };
};

export const openPlannedFileRange = async ({
  userId,
  entry,
  from,
  to,
  document,
}: {
  userId: string;
  entry: ZipPlanEntry;
  from: number;
  to: number;
  document: { source: string | null; connectorId: string | null; bucketKey: string | null };
}): Promise<Readable> => {
  const range = `bytes=${from}-${to}`;
  if (document.source === "GoogleDrive" && document.connectorId) {
    const { stream } = await streamDriveFile({
      userId,
      connectorId: document.connectorId,
      fileId: entry[2],
      range,
    });
    return stream;
  }
  if (!document.bucketKey) throw AppError.notFound("A file in this ZIP is missing its stored data");
  const object = await getFileStream(document.bucketKey, range);
  return object.Body as Readable;
};
