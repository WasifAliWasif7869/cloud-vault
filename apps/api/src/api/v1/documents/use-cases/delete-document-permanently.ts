import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { emitDocumentsDeleted } from "../../../../types/socket.js";
import { deleteDriveFile } from "../../integrations/use-cases/delete-drive-file.js";
import { releaseFileReferences } from "../files.shared.js";

const THUMBNAIL_KEY_PREFIX = "thumbnails/";

export const collectBucketKeys = (document: DocumentsModelType) => {
  const keys: string[] = [];
  if (document.thumbnail?.startsWith(THUMBNAIL_KEY_PREFIX)) keys.push(document.thumbnail);
  const meta = (document.meta ?? {}) as unknown as Record<string, unknown>;
  if (Array.isArray(meta.spriteUris)) {
    keys.push(...meta.spriteUris.filter((key): key is string => typeof key === "string"));
  }
  return keys;
};

const collectDocumentTree = async (document: DocumentsModelType) => {
  if (document.type !== "folder" || !document.documentId) return [document];
  const [result] = await DocumentsModel.aggregate<{
    descendants: DocumentsModelType[];
  }>([
    { $match: { userId: document.userId, documentId: document.documentId } },
    {
      $graphLookup: {
        from: "documents",
        startWith: "$documentId",
        connectFromField: "documentId",
        connectToField: "parentId",
        restrictSearchWithMatch: { userId: document.userId },
        as: "descendants",
      },
    },
    { $project: { descendants: 1 } },
  ]);
  return [document, ...(result?.descendants ?? [])];
};

export const deleteDocumentPermanently = async ({
  userId,
  document,
}: {
  userId: string;
  document: DocumentsModelType;
}) => {
  if (document.source === "GoogleDrive" && document.connectorId && document.documentId) {
    const [error] = await tryFn(() =>
      deleteDriveFile({
        userId,
        connectorId: document.connectorId!.toString(),
        fileId: document.documentId!,
      }),
    );
    if (error && !(error instanceof AppError && error.statusCode === 404)) throw error;
  }

  const documents = await collectDocumentTree(document);
  const documentIds = documents.map((doc) => doc.documentId).filter((id): id is string => !!id);
  const releasedFileIds = documents.map((doc) => doc.fileId).filter((id): id is NonNullable<typeof id> => !!id);

  for (const doc of documents) {
    for (const key of collectBucketKeys(doc)) {
      await bucketFileCleaner.add("bucketFileCleaner", { key });
    }
  }

  await DocumentsModel.deleteMany({ userId, documentId: { $in: documentIds } });
  await releaseFileReferences(releasedFileIds);
  emitDocumentsDeleted(userId, documentIds);
  return documentIds;
};
