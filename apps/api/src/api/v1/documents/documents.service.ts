import type { QueryFilter } from "mongoose";
import mongoose from "mongoose";
import { DOCUMENT_CHUNK_SIZE, DRIVE_FOLDER_MIME_TYPE } from "../../../config/constants.js";
import { config } from "../../../config/index.js";
import DocumentsModel, { type DocumentsModelType } from "../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../db/models/google-drive.model.js";
import UploadingDocuments from "../../../db/models/uploading-documents.js";
import type { UserModelType } from "../../../db/models/user.model.js";
import { AppError } from "../../../lib/app-error.js";
import { generateUUID, tryFn } from "../../../lib/global-functions.js";
import * as storage from "../../../lib/storage.js";
import { buildStoryboardVtt } from "../../../lib/thumbnail/video-thumbnail.js";
import { generateThumbnailQueue } from "../../../queues/generate-thumbnail.js";
import {
  cancelDriveResumableUpload,
  createDriveDocumentFromUpload,
  createDriveFolder,
  createDriveResumableUpload,
  trashDriveFile,
} from "../integrations/integrations.service.js";
import type {
  InitiateUploadPayload,
  ListDocumentsParams,
  NewFolderParams,
  StitchDocumentPayload,
  UploadDocumentPayload,
} from "./documents.schema.js";
import type { BreadcrumbAggregationResult } from "./documents.types.js";

export const listDocuments = async (user: UserModelType, params: ListDocumentsParams) => {
  const userId = user._id.toString();
  const source = params.source || "all";
  const userSentId = params.parentId;
  const search = params.search;
  const uploadedRootId = user.parentDirectoryId.toString();

  const filterParams: QueryFilter<DocumentsModelType> = { userId };
  if (search) filterParams.name = { $regex: search || "", $options: "i" }; // 'i' makes it case-insensitive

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
  const files = await Promise.all(
    (
      await DocumentsModel.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(user._id),
            parentId: filterParams.parentId,
            name: { $regex: search || "", $options: "i" },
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
            thumbnail: {
              $cond: {
                if: {
                  $and: [
                    { $eq: ["$integrationId", "GoogleDrive"] },
                    { $ne: ["$thumbnail", null] },
                    { $ne: [{ indexOfCP: ["$thumbnail", "googleusercontent.com"] }, -1] },
                  ],
                },
                // biome-ignore lint: false positive
                then: { $concat: ["https://drive.google.com/thumbnail?authuser=0&sz=w320&id=", "$documentId"] },
                else: "$thumbnail",
              },
            },
          },
        },
        {
          $project: {
            childData: 0,
          },
        },
      ])
    ).map(async (doc: DocumentsModelType) => {
      const thumbnailUrl = doc.thumbnail || "";
      if (thumbnailUrl.startsWith("thumbnails/") || doc.integrationId === "uploaded") {
        const [thumbnail, fileUri] = await Promise.all([
          storage.generateSignedUrl(thumbnailUrl),
          storage.generateSignedUrl(doc.fileUri),
        ]);
        const meta: Record<string, unknown> = { ...doc.meta };
        const spriteUris = meta.spriteUris;
        const hasStoryboard = Array.isArray(spriteUris) && spriteUris.length > 0;
        delete meta.spriteUris;
        delete meta.storyboardVtt;
        const storyboard = hasStoryboard ? `${config.baseUrl}/api/v1/documents/${doc.documentId}/storyboard.vtt` : null;
        return { ...doc, thumbnail, fileUri, meta: { ...meta, storyboard } };
      }
      return doc;
    }),
  );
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

export const createNewFolder = async ({
  userId,
  name,
  parentId,
  source,
  userParentId,
}: { userId: string; userParentId: string } & NewFolderParams) => {
  if (source === "drive") {
    const driveDoc = await GoogleDriveModel.findOne({ userId }).lean();
    const driveRootFolderId = driveDoc?.details?.driveRootFolderId ?? null;
    if (!driveRootFolderId) {
      throw AppError.badRequest("Google Drive is not connected");
    }

    const targetParentId = parentId || driveRootFolderId;
    if (targetParentId !== driveRootFolderId) {
      const parentFolder = await DocumentsModel.findOne({
        userId,
        documentId: targetParentId,
        type: "folder",
        integrationId: "GoogleDrive",
      }).lean();
      if (!parentFolder) {
        throw AppError.badRequest("Invalid parentId");
      }
    }

    const driveFile = await createDriveFolder({ userId, name, parentId: targetParentId });
    if (!driveFile.id) throw AppError.internal("Failed to create folder in Google Drive");
    return await DocumentsModel.insertOne({
      name: driveFile.name ?? name,
      userId: new mongoose.Types.ObjectId(userId),
      integrationId: "GoogleDrive",
      type: "folder",
      documentId: driveFile.id,
      parentId: targetParentId,
      mimeType: driveFile.mimeType ?? DRIVE_FOLDER_MIME_TYPE,
      originViewLink: driveFile.webViewLink ?? null,
    });
  }

  const targetParentId = parentId || userParentId;
  if (targetParentId !== userParentId) {
    const parentFolder = await DocumentsModel.findOne({
      userId,
      documentId: targetParentId,
      type: "folder",
      integrationId: "uploaded",
    }).lean();
    if (!parentFolder) {
      throw AppError.badRequest("Invalid parentId");
    }
  }

  const documentId = new mongoose.Types.ObjectId();
  return await DocumentsModel.insertOne({
    name,
    userId: new mongoose.Types.ObjectId(userId),
    integrationId: "uploaded",
    type: "folder",
    documentId: documentId.toString(),
    parentId: targetParentId,
  });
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

export const trashExistingDocument = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const document = await DocumentsModel.findOne({ userId, documentId });
  if (!document) {
    throw AppError.notFound("Document not found");
  }

  if (document.integrationId === "GoogleDrive") {
    await trashDriveFile({ userId, fileId: documentId });
  }

  document.trashed = true;
  await document.save();
  return document;
};

export const createUploadUrls = async (payload: UploadDocumentPayload, userId: string) => {
  const { totalParts, filename, mimeType } = payload;

  const bucketPath = `documents/${userId}/${generateUUID()}-${filename}`;

  const uploadId = await storage.createMultipartUpload(bucketPath, mimeType);
  if (!uploadId) {
    throw AppError.internal("Unable to initiate upload");
  }

  const urls = [];
  for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
    const url = await storage.generateUploadPartUrl(bucketPath, uploadId, partNumber);
    if (!url) {
      throw AppError.internal(`Unable to generate upload url for part ${partNumber}`);
    }
    urls.push({ partNumber, url });
  }

  return urls;
};

export const initiateFileUpload = async (data: InitiateUploadPayload & { userId: string; userParentId: string }) => {
  const { hash, userId, name, size, mimeType, parentId, userParentId, source } = data;

  if (source === "drive") {
    const existingDoc = await DocumentsModel.findOne({ userId, hash, integrationId: "GoogleDrive" });
    if (existingDoc) {
      return { status: "exist", id: existingDoc._id, url: existingDoc.originViewLink, source };
    }

    const existingUpload = await UploadingDocuments.findOne({ userId, hash, source: "drive" });
    if (existingUpload?.sessionUrl) {
      return { status: "progress", id: existingUpload._id, sessionUrl: existingUpload.sessionUrl, source };
    }

    const { sessionUrl, parentId: driveParentId } = await createDriveResumableUpload({
      userId,
      name,
      mimeType,
      size,
      parentId,
    });
    const uploadingDoc = await UploadingDocuments.insertOne({
      userId,
      name,
      hash,
      size,
      mimeType,
      parentId: driveParentId,
      sessionUrl,
      source,
    });
    return { status: "new", id: uploadingDoc._id, sessionUrl, source };
  }

  const existingDoc = await DocumentsModel.findOne({ userId, hash });
  if (existingDoc) {
    return {
      status: "exist",
      id: existingDoc._id,
      source,
    };
  }
  const totalChunks = Math.ceil(size / DOCUMENT_CHUNK_SIZE);
  const allPartNumbers = Array.from({ length: totalChunks }, (_, i) => {
    return i + 1;
  });

  const uploadingDoc = await UploadingDocuments.findOne({ userId, hash });
  if (uploadingDoc) {
    const uploadId = uploadingDoc.uploadId!;
    const bucketKey = uploadingDoc.bucketKey!;
    const alreadyUploadedParts = await storage.getUploadedParts({ bucketKey, uploadId });
    const uploadedPartNumbers = alreadyUploadedParts?.map((p) => p.PartNumber);
    const remainingParts = Array.from(new Set(allPartNumbers).difference(new Set(uploadedPartNumbers)));
    if (remainingParts.length <= 0) {
      return { status: "completed", id: uploadingDoc._id, uploadId, source };
    }
    const signedUrls = await storage.generateMultipartSignedUrls({
      bucketKey,
      partNumbers: remainingParts,
      uploadId,
    });
    return {
      status: "progress",
      id: uploadingDoc._id,
      signedUrls,
      uploadedParts: alreadyUploadedParts?.map((p) => ({ partNumber: p.PartNumber, eTag: p.ETag })) || [],
      uploadId,
      source,
    };
  } else {
    const bucketKey = `documents/${userId}/${generateUUID()}.${name.split(".").pop()}`;
    const result = await storage.generateMultiPartUpload({ bucketKey, hash, mimeType });
    const uploadId = result.UploadId!;
    const newUpload = await UploadingDocuments.insertOne({
      userId,
      name,
      uploadId,
      bucketKey,
      hash,
      size,
      parentId: parentId ?? userParentId,
      mimeType,
      source,
    });

    const signedUrls = await storage.generateMultipartSignedUrls({
      bucketKey,
      partNumbers: allPartNumbers,
      uploadId,
    });
    return { status: "new", id: newUpload._id, signedUrls, uploadId, source };
  }
};

export const mergeDocumentChunks = async ({
  id,
  userId,
  driveFileId,
}: {
  id: string;
  userId: string;
  driveFileId?: StitchDocumentPayload["driveFileId"];
}) => {
  const file = await UploadingDocuments.findOne({ _id: id, userId });
  if (!file) {
    throw AppError.notFound();
  }

  if (file.source === "drive") {
    if (!driveFileId) {
      throw AppError.badRequest("Drive file details are required");
    }
    const driveDocument = await createDriveDocumentFromUpload({ userId, fileId: driveFileId });
    await file.deleteOne();
    return driveDocument;
  }

  const uploadId = file.uploadId!;
  const res = await storage.completeMultiPartUpload({ bucketKey: file.bucketKey!, uploadId, hash: file.hash });
  if (!res) throw AppError.badRequest("Invalid Upload Id");

  const session = await mongoose.startSession();
  session.startTransaction();
  const [error, document] = await tryFn(async () => {
    const data = await DocumentsModel.insertOne(
      {
        documentId: new mongoose.Types.ObjectId().toString(),
        fileExtension: file.fileExtension,
        name: file.name,
        fileUri: file.bucketKey!,
        hash: file.hash,
        integrationId: "uploaded",
        mimeType: file.mimeType,
        userId: file.userId,
        size: file.size,
        parentId: file.parentId,
        type: "file",
      },
      { session },
    );
    await file.deleteOne({ session });
    await session.commitTransaction();
    await session.endSession();

    return data;
  });

  if (error) {
    await session.abortTransaction();
    await session.endSession();
    throw error;
  }

  await generateThumbnailQueue.add("generateThumbnail", document);

  return res;
};

export const terminateFileUpload = async ({ id, userId }: { id: string; userId: string }) => {
  const file = await UploadingDocuments.findOne({ _id: id, userId });
  if (!file) {
    throw AppError.notFound();
  }

  if (file.source === "drive") {
    if (file.sessionUrl) {
      await cancelDriveResumableUpload({ userId, sessionUrl: file.sessionUrl });
    }
  } else {
    await storage.abortMultiPartUpload({ bucketKey: file.bucketKey!, uploadId: file.uploadId! });
  }

  await file.deleteOne();
  return file;
};

export const getStoryboardVtt = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const doc = await DocumentsModel.findOne({ userId, documentId }).lean();
  if (!doc) throw AppError.notFound("Document not found");

  const meta = (doc.meta ?? {}) as Record<string, number | string[]>;
  const spriteKeys = (meta.spriteUris as string[]) ?? [];
  if (spriteKeys.length === 0) throw AppError.notFound("Storyboard not available for this document");

  const spriteUrls = await Promise.all(spriteKeys.map((key) => storage.generateSignedUrl(key)));

  return buildStoryboardVtt({
    spriteUrls,
    columns: meta.columns as number,
    rows: meta.rows as number,
    width: meta.width as number,
    height: meta.height as number,
    totalFrames: meta.totalFrames as number,
    interval: meta.interval as number,
    duration: meta.duration as number,
  });
};
