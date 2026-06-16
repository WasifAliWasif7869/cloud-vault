import type { Request, Response } from "express";
import type { UploadDocumentPayload } from "./documents.schema.js";
import { createUploadUrls, listDocuments } from "./documents.service.js";

export const listMyDocuments = async (_req: Request, res: Response) => {
  const list = await listDocuments();
  res.ok({ message: "Listing Done", list });
};

export const uploadDocument = async (req: Request, res: Response) => {
  const payload = req.body as UploadDocumentPayload;
  const userId = req.user._id.toString();
  const urls = await createUploadUrls(payload, userId);
  return res.ok({ message: "Signed Urls generated Successfully", urls });
};
