import type { Readable } from "node:stream";
import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getFileStream } from "../../../../lib/storage.js";
import type { ZipEntry } from "../../../../lib/zip-stream.js";
import { streamDriveFile } from "../../integrations/use-cases/stream-drive-file.js";

const GOOGLE_APPS_MIME_PREFIX = "application/vnd.google-apps.";
const MAX_ZIP_ITEMS = 5000;
const INVALID_PATH_CHARS = /[\\/:*?"<>|]/g;

interface ZipDocument {
  _id: mongoose.Types.ObjectId;
  documentId: string;
  parentId: string | null;
  name: string | null;
  type: string | null;
  mimeType: string | null;
  size: number | null;
  source: string | null;
  connectorId: mongoose.Types.ObjectId | null;
  fileId: mongoose.Types.ObjectId | null;
  updatedAt?: Date;
}

interface DescendantAggregationResult extends ZipDocument {
  descendants: ZipDocument[];
}

const stripControlChars = (value: string) =>
  Array.from(value)
    .filter((char) => char.charCodeAt(0) >= 0x20)
    .join("");

const safeName = (name: string | null) =>
  stripControlChars(name || "untitled")
    .replace(INVALID_PATH_CHARS, "_")
    .trim() || "untitled";

const uniqueName = (used: Set<string>, name: string) => {
  if (!used.has(name.toLowerCase())) {
    used.add(name.toLowerCase());
    return name;
  }
  const dot = name.lastIndexOf(".");
  const [base, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  for (let index = 1; ; index++) {
    const candidate = `${base} (${index})${ext}`;
    if (!used.has(candidate.toLowerCase())) {
      used.add(candidate.toLowerCase());
      return candidate;
    }
  }
};

const openDocument = (userId: string, doc: ZipDocument) => async (): Promise<Readable> => {
  if (doc.source === "GoogleDrive" && doc.connectorId) {
    const { stream } = await streamDriveFile({
      userId,
      connectorId: doc.connectorId.toString(),
      fileId: doc.documentId,
    });
    return stream;
  }
  const file = doc.fileId ? await FileModel.findById(doc.fileId).select("bucketKey").lean() : null;
  if (!file?.bucketKey) throw AppError.notFound(`"${doc.name}" is missing its stored file`);
  const object = await getFileStream(file.bucketKey);
  return object.Body as Readable;
};

export const buildZipEntries = async ({ userId, documentIds }: { userId: string; documentIds: string[] }) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const selected = await DocumentsModel.aggregate<DescendantAggregationResult>([
    {
      $match: {
        userId: userObjectId,
        documentId: { $in: Array.from(new Set(documentIds)) },
        trashed: { $ne: true },
      },
    },
    {
      $graphLookup: {
        from: "documents",
        startWith: "$documentId",
        connectFromField: "documentId",
        connectToField: "parentId",
        maxDepth: 50,
        restrictSearchWithMatch: { userId: userObjectId, trashed: { $ne: true } },
        as: "descendants",
      },
    },
  ]);
  if (!selected.length) throw AppError.notFound("None of the selected items could be found");

  const entries: ZipEntry[] = [];
  const usedByFolder = new Map<string, Set<string>>();
  const usedIn = (folderPath: string) => {
    let used = usedByFolder.get(folderPath);
    if (!used) {
      used = new Set();
      usedByFolder.set(folderPath, used);
    }
    return used;
  };

  const addDocument = (doc: ZipDocument, folderPath: string, childrenByParent: Map<string, ZipDocument[]>) => {
    if (doc.type !== "folder" && doc.mimeType?.startsWith(GOOGLE_APPS_MIME_PREFIX)) return;
    const name = uniqueName(usedIn(folderPath), safeName(doc.name));
    const path = folderPath ? `${folderPath}/${name}` : name;
    const modifiedAt = doc.updatedAt ?? new Date();

    if (doc.type === "folder") {
      entries.push({ path, size: 0, modifiedAt, isDirectory: true });
      for (const child of childrenByParent.get(doc.documentId) ?? []) addDocument(child, path, childrenByParent);
      return;
    }
    entries.push({ path, size: doc.size ?? 0, modifiedAt, isDirectory: false, open: openDocument(userId, doc) });
  };

  for (const root of selected) {
    const childrenByParent = new Map<string, ZipDocument[]>();
    for (const descendant of root.descendants) {
      if (!descendant.parentId) continue;
      childrenByParent.set(descendant.parentId, [...(childrenByParent.get(descendant.parentId) ?? []), descendant]);
    }
    addDocument(root, "", childrenByParent);
    if (entries.length > MAX_ZIP_ITEMS) {
      throw AppError.badRequest(`ZIP downloads are limited to ${MAX_ZIP_ITEMS} items`);
    }
  }

  const fileEntries = entries.filter((entry) => !entry.isDirectory);
  if (!fileEntries.length) throw AppError.badRequest("There are no downloadable files in this selection");

  const [first] = selected;
  const archiveName = selected.length === 1 && first ? `${safeName(first.name)}.zip` : "CloudVault download.zip";

  return {
    archiveName,
    entries,
    fileCount: fileEntries.length,
    totalSize: fileEntries.reduce((sum, entry) => sum + entry.size, 0),
  };
};
