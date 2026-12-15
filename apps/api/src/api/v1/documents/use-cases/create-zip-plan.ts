import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { buildZipLayout } from "../../../../lib/zip-layout.js";
import { emitZipPlanProgress } from "../../../../types/socket.js";
import { fileNameWithExtension } from "../files.shared.js";
import {
  computeStoredFileCrc32,
  signZipPlan,
  toLayoutEntries,
  uploadedPin,
  ZIP_PLAN_VERSION,
  type ZipPlan,
  type ZipPlanEntry,
} from "../zip-plan.shared.js";

const GOOGLE_APPS_MIME_PREFIX = "application/vnd.google-apps.";
const MAX_ZIP_ITEMS = 5000;
const CHECKSUM_CONCURRENCY = 4;
const PROGRESS_INTERVAL_MS = 250;
const INVALID_PATH_CHARS = /[\\/:*?"<>|]/g;

interface ZipDocument {
  documentId: string;
  parentId: string | null;
  name: string | null;
  type: string | null;
  fileExtension: string | null;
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
  const dot = name.lastIndexOf(".");
  const [base, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  for (let index = 0; ; index++) {
    const candidate = index === 0 ? name : `${base} (${index})${ext}`;
    if (!used.has(candidate.toLowerCase())) {
      used.add(candidate.toLowerCase());
      return candidate;
    }
  }
};

const runWithConcurrency = async <T>(items: T[], limit: number, task: (item: T) => Promise<void>) => {
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const item = items[next++];
      if (item !== undefined) await task(item);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
};

export const createZipPlan = async ({
  userId,
  documentIds,
  requestId,
}: {
  userId: string;
  documentIds: string[];
  requestId?: string;
}) => {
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

  const planned: { entry: ZipPlanEntry; doc: ZipDocument | null }[] = [];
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
    const fileName = doc.type === "folder" ? doc.name : fileNameWithExtension(doc.name, doc.fileExtension);
    const name = uniqueName(usedIn(folderPath), safeName(fileName));
    const path = folderPath ? `${folderPath}/${name}` : name;
    const modifiedAt = Math.floor((doc.updatedAt ?? new Date()).getTime() / 1000);

    if (doc.type === "folder") {
      planned.push({ entry: [path, 1, doc.documentId, 0, 0, modifiedAt, ""], doc: null });
      for (const child of childrenByParent.get(doc.documentId) ?? []) addDocument(child, path, childrenByParent);
      return;
    }
    planned.push({ entry: [path, 0, doc.documentId, doc.size ?? 0, 0, modifiedAt, ""], doc });
  };

  for (const root of selected) {
    const childrenByParent = new Map<string, ZipDocument[]>();
    for (const descendant of root.descendants) {
      if (!descendant.parentId) continue;
      childrenByParent.set(descendant.parentId, [...(childrenByParent.get(descendant.parentId) ?? []), descendant]);
    }
    addDocument(root, "", childrenByParent);
    if (planned.length > MAX_ZIP_ITEMS) {
      throw AppError.badRequest(`ZIP downloads are limited to ${MAX_ZIP_ITEMS} items`);
    }
  }

  const files = planned.filter((item): item is { entry: ZipPlanEntry; doc: ZipDocument } => item.doc !== null);
  if (!files.length) throw AppError.badRequest("There are no downloadable files in this selection");

  const storedFiles = await FileModel.find({
    _id: { $in: files.map(({ doc }) => doc.fileId).filter((id): id is mongoose.Types.ObjectId => !!id) },
  })
    .select("size crc32")
    .lean();
  const storedById = new Map(storedFiles.map((file) => [file._id.toString(), file]));

  const progress = {
    checkedFiles: 0,
    totalFiles: files.length,
    checkedBytes: 0,
    totalBytes: files.reduce((sum, { entry }) => sum + entry[3], 0),
  };
  let lastEmit = 0;
  const report = (force = false) => {
    if (!requestId) return;
    const now = Date.now();
    if (!force && now - lastEmit < PROGRESS_INTERVAL_MS) return;
    lastEmit = now;
    emitZipPlanProgress(userId, { requestId, ...progress });
  };
  report(true);

  await runWithConcurrency(files, CHECKSUM_CONCURRENCY, async ({ entry, doc }) => {
    let streamed = 0;
    await resolveChecksum(entry, doc, (bytes) => {
      streamed += bytes;
      progress.checkedBytes += bytes;
      report();
    });
    progress.checkedBytes += Math.max(entry[3] - streamed, 0);
    progress.checkedFiles += 1;
    report();
  });
  report(true);

  async function resolveChecksum(entry: ZipPlanEntry, doc: ZipDocument, onBytes: (bytes: number) => void) {
    if (!doc.fileId && doc.source === "GoogleDrive") {
      throw new AppError(409, `"${doc.name}" is still syncing from Google Drive`);
    }
    const fileId = doc.fileId?.toString();
    const stored = fileId ? storedById.get(fileId) : undefined;
    if (!fileId || !stored) throw AppError.notFound(`"${doc.name}" is missing its stored file`);
    entry[3] = stored.size ?? entry[3];
    entry[4] = stored.crc32 ?? (await computeStoredFileCrc32(fileId, onBytes)) ?? 0;
    entry[6] = uploadedPin(fileId);
  }

  const [first] = selected;
  const archiveName = selected.length === 1 && first ? `${safeName(first.name)}.zip` : "CloudVault download.zip";
  const plan: ZipPlan = {
    v: ZIP_PLAN_VERSION,
    u: userId,
    iat: Date.now(),
    n: archiveName,
    e: planned.map(({ entry }) => entry),
  };
  const serialized = JSON.stringify(plan);

  return {
    plan: serialized,
    signature: signZipPlan(serialized),
    name: archiveName,
    size: buildZipLayout(toLayoutEntries(plan)).totalSize,
    fileCount: files.length,
  };
};
