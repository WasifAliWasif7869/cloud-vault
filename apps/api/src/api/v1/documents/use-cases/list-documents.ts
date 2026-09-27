import type { PipelineStage, QueryFilter } from "mongoose";
import mongoose from "mongoose";
import { RECENT_DOCUMENTS_LIMIT } from "../../../../config/constants.js";
import { findDriveConnectors } from "../../../../db/models/connector.model.js";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import type { ListDocumentsParams } from "../documents.schema.js";
import { type DocumentWithFile, serializeDocumentForClient } from "../documents.serializer.js";
import type { BreadcrumbAggregationResult } from "../documents.types.js";

const fileLookupStages: PipelineStage[] = [
  {
    $lookup: {
      from: "files",
      localField: "fileId",
      foreignField: "_id",
      as: "fileData",
    },
  },
  {
    $addFields: {
      file: { $ifNull: [{ $arrayElemAt: ["$fileData", 0] }, null] },
    },
  },
  {
    $project: {
      fileData: 0,
    },
  },
];

const listRecentDocuments = async (user: AuthUserType, params: ListDocumentsParams) => {
  const userObjectId = new mongoose.Types.ObjectId(user._id);
  const source = params.source || "all";
  const matchStage: QueryFilter<DocumentsModelType> = {
    userId: userObjectId,
    type: "file",
    trashed: { $ne: true },
  };
  if (params.search) matchStage.name = { $regex: params.search, $options: "i" };
  if (source === "uploaded") matchStage.source = "uploaded";
  if (source === "drive") {
    matchStage.source = "GoogleDrive";
    if (params.connectorId) matchStage.connectorId = new mongoose.Types.ObjectId(params.connectorId);
  }

  const documents = await DocumentsModel.aggregate<DocumentWithFile>([
    { $match: matchStage },
    { $sort: { createdAt: -1 } },
    {
      $graphLookup: {
        from: "documents",
        startWith: "$parentId",
        connectFromField: "parentId",
        connectToField: "documentId",
        as: "trashedAncestors",
        maxDepth: 50,
        restrictSearchWithMatch: { userId: userObjectId, type: "folder" },
      },
    },
    { $match: { "trashedAncestors.trashed": { $ne: true } } },
    { $limit: RECENT_DOCUMENTS_LIMIT },
    { $project: { trashedAncestors: 0 } },
    ...fileLookupStages,
  ]);

  return Promise.all(documents.map((doc) => serializeDocumentForClient(doc)));
};

export const listDocuments = async (user: AuthUserType, params: ListDocumentsParams) => {
  if (params.recent === "true") {
    return { files: await listRecentDocuments(user, params), breadcrumbs: [] };
  }

  const userId = user._id.toString();
  const source = params.source || "all";
  const userSentId = params.parentId;
  const search = params.search;
  const trashed = params.trashed === "true";
  const uploadedRootId = user.rootFolderId.toString();

  const filterParams: QueryFilter<DocumentsModelType> = { userId };
  if (search) filterParams.name = { $regex: search || "", $options: "i" }; // 'i' makes it case-insensitive

  if (userSentId) {
    filterParams.parentId = userSentId;
  } else {
    const parentIds: (string | undefined)[] = [];
    if (source === "all" || source === "drive") {
      const connectors = await findDriveConnectors(userId).select("rootFolderId").lean();
      const driveRootIds = connectors
        .filter((connector) => !params.connectorId || connector._id.toString() === params.connectorId)
        .map((connector) => connector.rootFolderId);
      if (source === "all") parentIds.push(uploadedRootId);
      parentIds.push(...driveRootIds);
    } else {
      parentIds.push(uploadedRootId);
    }
    filterParams.parentId = { $in: parentIds.filter((v): v is string => !!v) };
  }

  const matchStage: QueryFilter<DocumentsModelType> = {
    userId: new mongoose.Types.ObjectId(user._id),
    name: { $regex: search || "", $options: "i" },
    trashed: trashed ? true : { $ne: true },
  };
  matchStage.parentId = filterParams.parentId;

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
          $graphLookup: {
            from: "documents",
            startWith: "$documentId",
            connectFromField: "documentId",
            connectToField: "parentId",
            maxDepth: 50,
            restrictSearchWithMatch: {
              userId: matchStage.userId,
              type: { $in: ["file", "folder"] },
              ...(trashed ? {} : { trashed: { $ne: true } }),
            },
            as: "descendants",
          },
        },
        {
          $lookup: {
            from: "files",
            localField: "fileId",
            foreignField: "_id",
            as: "fileData",
          },
        },
        {
          $addFields: {
            childCount: {
              $arrayElemAt: ["$childData.count", 0],
            },
            size: {
              $cond: [
                { $eq: ["$type", "folder"] },
                {
                  $sum: {
                    $map: {
                      input: {
                        $filter: { input: "$descendants", as: "item", cond: { $eq: ["$$item.type", "file"] } },
                      },
                      as: "item",
                      in: { $ifNull: ["$$item.size", 0] },
                    },
                  },
                },
                "$size",
              ],
            },
            file: { $ifNull: [{ $arrayElemAt: ["$fileData", 0] }, null] },
          },
        },
        {
          $project: {
            childData: 0,
            descendants: 0,
            fileData: 0,
          },
        },
      ])
    ).map((doc: DocumentWithFile) => serializeDocumentForClient(doc)),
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
