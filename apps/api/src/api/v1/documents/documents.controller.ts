import type { Request, Response } from "express";
import { AppError } from "../../../lib/app-error.js";
import {
  initiateUploadSchema,
  type ListDocumentsParams,
  type NewFolderParams,
  type RenameDocumentParams,
  type UploadDocumentPayload,
} from "./documents.schema.js";
import {
  createNewFolder,
  createUploadUrls,
  initiateFileUpload,
  listDocuments,
  mergeDocumentChunks,
  renameExistingDocument,
} from "./documents.service.js";

export const listMyDocuments = async (req: Request, res: Response) => {
  const user = req.user;
  const params = req.query as ListDocumentsParams;
  const { files, breadcrumbs } = await listDocuments(user, params);
  res.ok({
    message: "Fetched Files list successfully",
    files,
    breadcrumbs,
  });
};

export const createFolder = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  const { name, parentId: sentParentId } = req.body as NewFolderParams;
  const parentId = sentParentId ?? req.user.parentDirectoryId.toString();
  await createNewFolder({ userId, name, parentId });
  return res.ok({ message: "Folder Created Successfully" });
};

export const renameDocument = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  const name = (req.body as RenameDocumentParams).name;
  const documentId = req.params.documentId as string;
  await renameExistingDocument({ userId, documentId, name });
  return res.ok({ message: "Folder renamed successfully" });
};

export const uploadDocument = async (req: Request, res: Response) => {
  const payload = req.body as UploadDocumentPayload;
  const userId = req.user._id.toString();
  const urls = await createUploadUrls(payload, userId);
  return res.ok({ message: "Signed Urls generated Successfully", urls });
};

export const initiateUpload = async (req: Request, res: Response) => {
  const userId = req.user._id.toString();
  const validationResult = await initiateUploadSchema.safeParseAsync(req.headers);
  if (!validationResult.success) throw AppError.badRequest();
  const result = await initiateFileUpload({ userId, ...validationResult.data });
  console.log(result);
  return res.ok({ message: "Upload Initiated", result });
};

export const stitchDocument = async (req: Request, res: Response) => {
  const uploadId = req.params.uploadId as string;
  await mergeDocumentChunks({ uploadId });
  return res.ok({ message: "Document Created" });
};
