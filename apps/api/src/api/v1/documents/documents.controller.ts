import type { Request, Response } from "express";
import type { ListDocumentsParams, NewFolderParams, UploadDocumentPayload } from "./documents.schema.js";
import { createNewFolder, createUploadUrls, listDocuments } from "./documents.service.js";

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
  console.log(await createNewFolder({ userId, name, parentId }));
  return res.ok({ message: "Folder Created Successfully" });
};

export const uploadDocument = async (req: Request, res: Response) => {
  const payload = req.body as UploadDocumentPayload;
  const userId = req.user._id.toString();
  const urls = await createUploadUrls(payload, userId);
  return res.ok({ message: "Signed Urls generated Successfully", urls });
};
