import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { emitDocumentsAdded } from "../../../../types/socket.js";
import { createDriveClientForConnector, getOwnedDriveConnector } from "../../integrations/drive.shared.js";
import type { MoveDocumentsParams } from "../documents.schema.js";

interface AncestorAggregationResult {
  documentId: string;
  ancestors: { documentId: string }[];
}

const resolveDestination = async ({
  user,
  source,
  connectorId,
  targetParentId,
}: {
  user: AuthUserType;
  source: string;
  connectorId: string | null;
  targetParentId?: string | null;
}) => {
  const userId = user._id.toString();

  if (source === "GoogleDrive") {
    if (!connectorId) throw AppError.badRequest("Drive item is not linked to a connector");
    const connector = await getOwnedDriveConnector(userId, connectorId);
    const rootId = connector.rootFolderId;
    const parentId = targetParentId || rootId;
    if (parentId !== rootId) {
      const folder = await DocumentsModel.exists({
        userId,
        documentId: parentId,
        type: "folder",
        connectorId: connector._id,
        trashed: { $ne: true },
      });
      if (!folder) throw AppError.badRequest("Destination folder not found");
    }
    return { parentId, rootId, connector };
  }

  const rootId = user.rootFolderId.toString();
  const parentId = targetParentId || rootId;
  if (parentId !== rootId) {
    const folder = await DocumentsModel.exists({
      userId,
      documentId: parentId,
      type: "folder",
      source: "uploaded",
      trashed: { $ne: true },
    });
    if (!folder) throw AppError.badRequest("Destination folder not found");
  }
  return { parentId, rootId, connector: null };
};

const assertNotIntoItself = async (userId: string, destinationId: string, movingIds: Set<string>) => {
  if (movingIds.has(destinationId)) throw AppError.badRequest("A folder cannot be moved into itself");
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const [destination] = await DocumentsModel.aggregate<AncestorAggregationResult>([
    { $match: { userId: userObjectId, documentId: destinationId } },
    {
      $graphLookup: {
        from: "documents",
        startWith: "$parentId",
        connectFromField: "parentId",
        connectToField: "documentId",
        maxDepth: 50,
        restrictSearchWithMatch: { userId: userObjectId, type: "folder" },
        as: "ancestors",
      },
    },
    { $project: { documentId: 1, "ancestors.documentId": 1 } },
  ]);
  if (destination?.ancestors.some((ancestor) => movingIds.has(ancestor.documentId))) {
    throw AppError.badRequest("A folder cannot be moved into one of its own subfolders");
  }
};

export const moveDocuments = async ({
  user,
  documentIds,
  targetParentId,
}: { user: AuthUserType } & MoveDocumentsParams) => {
  const userId = user._id.toString();
  const uniqueIds = Array.from(new Set(documentIds));
  const documents = await DocumentsModel.find({ userId, documentId: { $in: uniqueIds }, trashed: { $ne: true } })
    .select("documentId name type mimeType source connectorId parentId")
    .lean();
  if (documents.length !== uniqueIds.length) throw AppError.notFound("Some items could not be found");

  const [first] = documents;
  if (!first) throw AppError.badRequest("Nothing to move");
  const connectorId = first.connectorId?.toString() ?? null;
  const isSingleLocation = documents.every(
    (doc) => doc.source === first.source && (doc.connectorId?.toString() ?? null) === connectorId,
  );
  if (!isSingleLocation) {
    throw AppError.badRequest("Items from different locations cannot be moved together");
  }

  const destination = await resolveDestination({
    user,
    source: first.source ?? "uploaded",
    connectorId,
    targetParentId,
  });
  await assertNotIntoItself(userId, destination.parentId, new Set(uniqueIds));

  const toMove = documents.filter((doc) => doc.parentId !== destination.parentId);
  if (!toMove.length) return { moved: [], parentId: destination.parentId };

  if (destination.connector) {
    const drive = createDriveClientForConnector(destination.connector);
    for (const doc of toMove) {
      await drive.files.update({
        fileId: doc.documentId!,
        addParents: destination.parentId,
        ...(doc.parentId ? { removeParents: doc.parentId } : {}),
        fields: "id, parents",
      });
    }
  }

  await DocumentsModel.bulkWrite(
    toMove.map((doc) => ({
      updateOne: {
        filter: { _id: doc._id },
        update: { $set: { parentId: destination.parentId } },
      },
    })),
    { ordered: false },
  );

  emitDocumentsAdded(
    userId,
    toMove.map((doc) => doc.documentId).filter((id): id is string => !!id),
  );

  return {
    moved: toMove.map((doc) => ({ ...doc, previousParentId: doc.parentId, parentId: destination.parentId })),
    parentId: destination.parentId,
    rootId: destination.rootId,
  };
};
