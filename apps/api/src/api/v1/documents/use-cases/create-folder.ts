import mongoose from "mongoose";
import { DRIVE_FOLDER_MIME_TYPE } from "../../../../config/constants.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getOwnedDriveConnector } from "../../integrations/drive.shared.js";
import { createDriveFolder } from "../../integrations/use-cases/create-drive-folder.js";
import type { NewFolderParams } from "../documents.schema.js";

export const createNewFolder = async ({
  userId,
  name,
  parentId,
  source,
  connectorId,
  userParentId,
}: { userId: string; userParentId: string } & NewFolderParams) => {
  if (source === "drive") {
    if (!connectorId) {
      throw AppError.badRequest("connectorId is required for Google Drive folders");
    }
    const connector = await getOwnedDriveConnector(userId, connectorId);
    const rootFolderId = connector.rootFolderId;
    if (!rootFolderId) {
      throw AppError.badRequest("Google Drive is not connected");
    }

    const targetParentId = parentId || rootFolderId;
    if (targetParentId !== rootFolderId) {
      const parentFolder = await DocumentsModel.findOne({
        userId,
        documentId: targetParentId,
        type: "folder",
        connectorId: connector._id,
      }).lean();
      if (!parentFolder) {
        throw AppError.badRequest("Invalid parentId");
      }
    }

    const driveFile = await createDriveFolder({
      userId,
      connectorId,
      name,
      parentId: targetParentId,
    });
    if (!driveFile.id) throw AppError.internal("Failed to create folder in Google Drive");
    return await DocumentsModel.insertOne({
      name: driveFile.name ?? name,
      userId: new mongoose.Types.ObjectId(userId),
      source: "GoogleDrive",
      connectorId: connector._id,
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
      source: "uploaded",
    }).lean();
    if (!parentFolder) {
      throw AppError.badRequest("Invalid parentId");
    }
  }

  const documentId = new mongoose.Types.ObjectId();
  return await DocumentsModel.insertOne({
    name,
    userId: new mongoose.Types.ObjectId(userId),
    source: "uploaded",
    type: "folder",
    documentId: documentId.toString(),
    parentId: targetParentId,
  });
};
