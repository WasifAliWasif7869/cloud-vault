import mongoose from "mongoose";
import { DRIVE_FOLDER_MIME_TYPE } from "../../../../config/constants.js";
import { findDriveConnector } from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveFolder } from "../../integrations/use-cases/create-drive-folder.js";
import type { NewFolderParams } from "../documents.schema.js";

export const createNewFolder = async ({
  userId,
  name,
  parentId,
  source,
  userParentId,
}: { userId: string; userParentId: string } & NewFolderParams) => {
  if (source === "drive") {
    const driveDoc = await findDriveConnector(userId).lean();
    const driveRootFolderId = driveDoc?.driveRootFolderId ?? null;
    if (!driveRootFolderId) {
      throw AppError.badRequest("Google Drive is not connected");
    }

    const targetParentId = parentId || driveRootFolderId;
    if (targetParentId !== driveRootFolderId) {
      const parentFolder = await DocumentsModel.findOne({
        userId,
        documentId: targetParentId,
        type: "folder",
        connectorId: "GoogleDrive",
      }).lean();
      if (!parentFolder) {
        throw AppError.badRequest("Invalid parentId");
      }
    }

    const driveFile = await createDriveFolder({
      userId,
      name,
      parentId: targetParentId,
    });
    if (!driveFile.id)
      throw AppError.internal("Failed to create folder in Google Drive");
    return await DocumentsModel.insertOne({
      name: driveFile.name ?? name,
      userId: new mongoose.Types.ObjectId(userId),
      connectorId: "GoogleDrive",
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
      connectorId: "uploaded",
    }).lean();
    if (!parentFolder) {
      throw AppError.badRequest("Invalid parentId");
    }
  }

  const documentId = new mongoose.Types.ObjectId();
  return await DocumentsModel.insertOne({
    name,
    userId: new mongoose.Types.ObjectId(userId),
    connectorId: "uploaded",
    type: "folder",
    documentId: documentId.toString(),
    parentId: targetParentId,
  });
};
