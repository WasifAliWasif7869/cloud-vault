import type { QueryFilter } from "mongoose";
import mongoose from "mongoose";
import DocumentsModel, { type DocumentsModelType } from "../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../db/models/google-drive.model.js";
import type { UserModelType } from "../../../db/models/user.model.js";
import { AppError } from "../../../lib/app-error.js";
import { generateUUID } from "../../../lib/global-functions.js";
import { createMultipartUpload, generateUploadPartUrl } from "../../../lib/storage.js";
import type { ListDocumentsParams, NewFolderParams, UploadDocumentPayload } from "./documents.schema.js";
import type { BreadcrumbAggregationResult } from "./documents.types.js";

export const listDocuments = async (user: UserModelType, params: ListDocumentsParams) => {
  const userId = user._id.toString();
  const source = params.source || "all";
  const userSentId = params.parentId;
  const search = params.search;
  const uploadedRootId = user.parentDirectoryId.toString();

  const filterParams: QueryFilter<DocumentsModelType> = { userId };
  if (search) filterParams.name = { $regex: search, $options: "i" }; // 'i' makes it case-insensitive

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
  const files = await DocumentsModel.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(user._id),
        parentId: filterParams.parentId,
        name: { $regex: search, $options: "i" },
        trashed: { $ne: true },
      },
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
  ]);

  if (!userSentId) {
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

export const createNewFolder = async ({ userId, name, parentId }: { userId: string } & NewFolderParams) => {
  const documentId = new mongoose.Types.ObjectId();
  const newFolderObject: Omit<DocumentsModelType, "_id"> = {
    name,
    userId: new mongoose.Types.ObjectId(userId),
    integrationId: "uploaded",
    type: "folder",
    documentId: documentId.toString(),
  };
  if (parentId) newFolderObject.parentId = parentId;
  return await DocumentsModel.insertOne(newFolderObject);
};

export const renameExistingDocument = async ({
  userId,
  documentId,
  name,
}: {
  userId: string;
  documentId: string;
  name: string;
}) => {
  const updatedDoc = DocumentsModel.updateOne({ userId, documentId }, { $set: { name } });
  return updatedDoc;
};

export const createUploadUrls = async (payload: UploadDocumentPayload, userId: string) => {
  const { totalParts, filename, mimeType } = payload;

  const bucketPath = `documents/${userId}/${generateUUID()}-${filename}`;

  const uploadId = await createMultipartUpload(bucketPath, mimeType);
  if (!uploadId) {
    throw AppError.internal("Unable to initiate upload");
  }

  const urls = [];
  for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
    const url = await generateUploadPartUrl(bucketPath, uploadId, partNumber);
    if (!url) {
      throw AppError.internal(`Unable to generate upload url for part ${partNumber}`);
    }
    urls.push({ partNumber, url });
  }

  return urls;
};
