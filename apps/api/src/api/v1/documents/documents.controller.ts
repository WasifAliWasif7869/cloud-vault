import type { Request, Response } from "express";
import type { ListDocumentsParams, UploadDocumentPayload } from "./documents.schema.js";
import { createUploadUrls, listDocuments } from "./documents.service.js";

export const listMyDocuments = async (req: Request, res: Response) => {
  const user = req.user;
  const params = req.query as ListDocumentsParams;
  const { files, breadcrumbs } = await listDocuments(user, params);
  res.ok({ message: "Fetched Files list successfully", files, breadcrumbs });
};

export const uploadDocument = async (req: Request, res: Response) => {
  const payload = req.body as UploadDocumentPayload;
  const userId = req.user._id.toString();
  const urls = await createUploadUrls(payload, userId);
  return res.ok({ message: "Signed Urls generated Successfully", urls });
};
