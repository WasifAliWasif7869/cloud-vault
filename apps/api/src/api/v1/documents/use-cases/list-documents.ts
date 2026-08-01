import type { QueryFilter } from "mongoose";
import mongoose from "mongoose";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import type { UserModelType } from "../../../../db/models/user.model.js";
import type { ListDocumentsParams } from "../documents.schema.js";
import { serializeDocumentForClient } from "../documents.serializer.js";
import type { BreadcrumbAggregationResult } from "../documents.types.js";

export const listDocuments = async (user: UserModelType, params: ListDocumentsParams) => {
  const userId = user._id.toString();
  const source = params.source || "all";
  const userSentId = params.parentId;
  const search = params.search;
  const trashed = params.trashed === "true";
  const uploadedRootId = user.parentDirectoryId.toString();

  const filterParams: QueryFilter<DocumentsModelType> = { userId };
  if (search) filterParams.name = { $regex: search || "", $options: "i" }; // 'i' makes it case-insensitive

  if (!trashed) {
    if (userSentId) {
      filterParams.parentId = userSentId;
    } else {
      const parentIds: (string | undefined)[] = [];
      if (source === "all" || source === "drive") {
        const driveDoc = await GoogleDriveModel.findOne({ userId }).lean();
        const driveRootId = driveDoc?.details?.driveRootFolderId;
        source === "drive" ? parentIds.push(driveRootId) : parentIds.push(uploadedRootId, driveRootId);
      } else {
        parentIds.push(uploadedRootId);
      }
      filterParams.parentId = { $in: parentIds.filter((v): v is string => !!v) };
    }
  }

  const matchStage: QueryFilter<DocumentsModelType> = {
    userId: new mongoose.Types.ObjectId(user._id),
    name: { $regex: search || "", $options: "i" },
    trashed: trashed ? true : { $ne: true },
  };
  if (!trashed) matchStage.parentId = filterParams.parentId;

  const files = await Promise.all(
    (
      await DocumentsModel.aggregate([
        {
          $match: matchStage,
        },
        {
          $sort: {
            type: -1,
            name: 1,
          },
        },
        {
          $lookup: {
            from: "documents",
            let: {
              folderId: "$documentId",
              isFolder: { $eq: ["$type", "folder"] },
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ["$parentId", "$$folderId"],
                  },
                },
              },
              { $count: "count" },
            ],
            as: "childData",
          },
        },
        {
          $addFields: {
            childCount: {
              $arrayElemAt: ["$childData.count", 0],
            },
          },
        },
        {
          $project: {
            childData: 0,
          },
        },
      ])
    ).map((doc: DocumentsModelType) => serializeDocumentForClient(doc)),
  );
  if (trashed || !userSentId) {
    return { files, breadcrumbs: [] };
  }

  const breadcrumbPath = await DocumentsModel.aggregate<BreadcrumbAggregationResult>([
    {
      $match: {
        documentId: userSentId,
      },
    },
    {
      $graphLookup: {
        from: "documents",
        startWith: "$parentId",
        connectFromField: "parentId",
        connectToField: "documentId",
        depthField: "level",
        as: "ancestors",
      },
    },
  ]);

  if (!breadcrumbPath.length) return { files, breadcrumbs: [] };

  const current = breadcrumbPath[0]!;
  const { documentId: id, name, ancestors } = current;
  const breadcrumbs = ancestors
    .sort((a, b) => b.level - a.level)
    .map((ancestor) => ({
      id: ancestor.documentId,
      name: ancestor.name,
    }));
  breadcrumbs.push({ id, name });
  return { files, breadcrumbs };
};
