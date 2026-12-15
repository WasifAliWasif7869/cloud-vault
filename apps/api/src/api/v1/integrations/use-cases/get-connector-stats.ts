import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { categorizeMimeType, FILE_CATEGORIES, type FileCategory } from "../../analytics/analytics.shared.js";
import { getOwnedDriveConnector } from "../drive.shared.js";

type DriveSyncState = "synced" | "syncing" | "failed" | "unsupported";

export const getConnectorStats = async (userId: string, connectorId: string) => {
  const connector = await getOwnedDriveConnector(userId, connectorId);
  const documents = await DocumentsModel.find({ userId, connectorId: connector._id, trashed: { $ne: true } })
    .select("type mimeType size fileId meta")
    .lean();

  const files = documents.filter((doc) => doc.type === "file");
  const storedIds = files.flatMap((doc) => (doc.fileId ? [doc.fileId] : []));
  const processingIds = new Set(
    (
      await FileModel.find({ _id: { $in: storedIds }, status: "processing" })
        .select("_id")
        .lean()
    ).map((file) => file._id.toString()),
  );

  const sync: Record<DriveSyncState, number> = { synced: 0, syncing: 0, failed: 0, unsupported: 0 };
  const byCategory = new Map<FileCategory, { files: number; bytes: number }>(
    FILE_CATEGORIES.map((category) => [category, { files: 0, bytes: 0 }]),
  );
  let bytes = 0;
  let processing = 0;

  for (const doc of files) {
    const meta = (doc.meta ?? {}) as unknown as Record<string, unknown>;
    const revision = meta.revision;
    const state: DriveSyncState =
      typeof revision !== "string"
        ? "unsupported"
        : meta.mirroredRevision === revision
          ? "synced"
          : meta.failedRevision === revision
            ? "failed"
            : "syncing";
    sync[state] += 1;
    if (doc.fileId && processingIds.has(doc.fileId.toString())) processing += 1;

    const size = doc.size ?? 0;
    bytes += size;
    const category = byCategory.get(categorizeMimeType(doc.mimeType ?? null))!;
    category.files += 1;
    category.bytes += size;
  }

  return {
    connectorId: String(connector._id),
    lastSyncedAt: connector.lastSyncedAt ?? null,
    totals: { files: files.length, folders: documents.length - files.length, bytes },
    sync: { ...sync, processing },
    categories: FILE_CATEGORIES.map((category) => ({ category, ...byCategory.get(category)! })).filter(
      (entry) => entry.files > 0,
    ),
  };
};
