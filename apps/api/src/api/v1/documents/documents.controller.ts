import type { Request, Response } from "express";
import type {
  InitiateUploadPayload,
  ListDocumentsParams,
  NewFolderParams,
  RenameDocumentParams,
  StitchDocumentPayload,
  UpdateDocumentContentPayload,
  UploadDocumentPayload,
} from "./documents.schema.js";
import { createNewFolder } from "./use-cases/create-folder.js";
import { createUploadUrls } from "./use-cases/create-upload-urls.js";
import { getHlsPlaylist } from "./use-cases/get-hls-playlist.js";
import { getStoryboardVtt } from "./use-cases/get-storyboard-vtt.js";
import { hardDeleteTrashedDocument } from "./use-cases/hard-delete-document.js";
import { initiateFileUpload } from "./use-cases/initiate-upload.js";
import { listDocuments } from "./use-cases/list-documents.js";
import { mergeDocumentChunks } from "./use-cases/merge-document-chunks.js";
import { renameExistingDocument } from "./use-cases/rename-document.js";
import { restoreExistingDocument } from "./use-cases/restore-document.js";
import { retryDocumentProcessing } from "./use-cases/retry-processing.js";
import { streamDocument } from "./use-cases/stream-document.js";
import { terminateFileUpload } from "./use-cases/terminate-upload.js";
import { trashExistingDocument } from "./use-cases/trash-document.js";
import { updateExistingDocumentContent } from "./use-cases/update-document-content.js";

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
  const userId = req.user._id;
  const { name, parentId, source, connectorId } = req.body as NewFolderParams;
  await createNewFolder({
    userId,
    name,
    parentId,
    source,
    connectorId,
    userParentId: req.user.rootFolderId.toString(),
  });
  return res.ok({ message: "Folder Created Successfully" });
};

export const renameDocument = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const name = (req.body as RenameDocumentParams).name;
  const documentId = req.params.documentId as string;
  await renameExistingDocument({ userId, documentId, name });
  return res.ok({ message: "Folder renamed successfully" });
};

export const trashDocument = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  await trashExistingDocument({ userId, documentId });
  return res.ok({ message: "Document trashed successfully" });
};

export const hardDeleteDocument = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  await hardDeleteTrashedDocument({ userId, documentId });
  return res.ok({ message: "Document deleted successfully" });
};

export const restoreDocument = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  await restoreExistingDocument({ userId, documentId });
  return res.ok({ message: "Document restored successfully" });
};

export const retryProcessing = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  await retryDocumentProcessing({ userId, documentId });
  return res.ok({ message: "Processing restarted" });
};

export const updateDocumentContent = async (req: Request, res: Response) => {
  const documentId = req.params.documentId as string;
  const { content } = req.body as UpdateDocumentContentPayload;
  await updateExistingDocumentContent({ user: req.user, documentId, content });
  return res.ok({ message: "Document saved" });
};

export const uploadDocument = async (req: Request, res: Response) => {
  const payload = req.body as UploadDocumentPayload;
  const userId = req.user._id;
  const urls = await createUploadUrls(payload, userId);
  return res.ok({ message: "Signed Urls generated Successfully", urls });
};

export const initiateUpload = async (req: Request, res: Response) => {
  const data = req.body as InitiateUploadPayload;
  const result = await initiateFileUpload({
    ...data,
    user: req.user,
    userId: req.user._id,
    userParentId: req.user.rootFolderId.toString(),
  });
  return res.ok({ message: "Upload Initiated", result });
};

export const terminateUpload = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  const userId = req.user._id;
  await terminateFileUpload({ id, userId });
  return res.ok({ message: "Upload terminated" });
};

export const stitchDocument = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user._id;
  const { driveFileId } = req.body as StitchDocumentPayload;
  await mergeDocumentChunks({ id, userId, driveFileId });
  return res.ok({ message: "Document Created" });
};

export const getStoryboard = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const vtt = await getStoryboardVtt({ userId, documentId });
  res.setHeader("Content-Type", "text/vtt");
  return res.send(vtt);
};

export const getHlsPlaylistFile = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const playlist = await getHlsPlaylist({ userId, documentId, playlist: req.params.playlist as string });
  res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
  res.setHeader("Cache-Control", "private, no-store");
  return res.send(playlist);
};

export const streamMedia = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const { statusCode, headers, stream } = await streamDocument({
    userId,
    documentId,
    range: req.headers.range,
  });
  res.writeHead(statusCode, headers);
  res.on("close", () => stream.destroy());
  stream.on("error", (err) => {
    console.error(`Stream error for document ${documentId}:`, err);
    res.destroy(err);
  });
  stream.pipe(res);
};
