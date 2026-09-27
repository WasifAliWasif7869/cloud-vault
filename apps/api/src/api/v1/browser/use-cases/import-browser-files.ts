import type { Readable } from "node:stream";
import { config } from "../../../../config/index.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { formatBytes } from "../../../../lib/global-functions.js";
import { getFileStream } from "../../../../lib/storage.js";
import { getContainer } from "../../../../services/rbi-engine/container-manager.js";
import { workerFetch } from "../../../../services/rbi-engine/worker-client.js";

export const importBrowserFiles = async (userId: string, sessionId: string, documentIds: string[]) => {
  const container = getContainer(userId);
  if (!container) throw AppError.notFound("Browser session not found");

  const documents = await DocumentsModel.find({
    userId,
    documentId: { $in: documentIds },
    type: "file",
    trashed: false,
  }).lean();
  if (documents.length !== new Set(documentIds).size) throw AppError.notFound("Some files could not be found");
  if (documents.some((doc) => doc.source !== "uploaded" || !doc.fileId)) {
    throw AppError.badRequest("Only files uploaded to CloudVault can be used here");
  }
  const oversized = documents.find((doc) => (doc.size ?? 0) > config.rbi.maxImportBytes);
  if (oversized) {
    throw new AppError(
      413,
      `${oversized.name} is larger than the ${formatBytes(config.rbi.maxImportBytes)} browser upload limit`,
    );
  }

  const fileIds = documents.flatMap((doc) => (doc.fileId ? [doc.fileId] : []));
  const files = await FileModel.find({ _id: { $in: fileIds } })
    .select("bucketKey")
    .lean();
  const bucketKeys = new Map(files.map((file) => [file._id.toString(), file.bucketKey]));

  const paths: string[] = [];
  for (const doc of documents) {
    const bucketKey = bucketKeys.get(doc.fileId!.toString());
    if (!bucketKey) throw AppError.notFound(`File not found: ${doc.name}`);

    const object = await getFileStream(bucketKey);
    const response = await workerFetch(
      container.workerUrl,
      `/sessions/${sessionId}/home/import?name=${encodeURIComponent(doc.name || "file")}`,
      { ownerId: userId, stream: object.Body as Readable },
    );
    const { path } = (await response.json()) as { path: string };
    paths.push(path);
  }

  return paths;
};
