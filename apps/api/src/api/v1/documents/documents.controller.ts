import type { Request, Response } from "express";
import { checkStorageAlert } from "../../../lib/notifications/storage-alert.js";
import { writeZipRange } from "../../../lib/zip-layout.js";
import { documentAction, documentTarget, recordActivity } from "../activity/activity.shared.js";
import type {
  InitiateUploadPayload,
  ListDocumentsParams,
  MoveDocumentsParams,
  NewFolderParams,
  RenameDocumentParams,
  SignUploadPartsPayload,
  StitchDocumentPayload,
  UploadDocumentPayload,
  ZipDocumentsParams,
  ZipRangeParams,
} from "./documents.schema.js";
import { createNewFolder } from "./use-cases/create-folder.js";
import { createUploadUrls } from "./use-cases/create-upload-urls.js";
import { createZipPlan } from "./use-cases/create-zip-plan.js";
import { downloadDocument } from "./use-cases/download-document.js";
import { getCaptionVtt } from "./use-cases/get-caption-vtt.js";
import { getDownloadSource } from "./use-cases/get-download-source.js";
import { getHlsPlaylist } from "./use-cases/get-hls-playlist.js";
import { getStoryboardVtt } from "./use-cases/get-storyboard-vtt.js";
import { hardDeleteTrashedDocument } from "./use-cases/hard-delete-document.js";
import { initiateFileUpload } from "./use-cases/initiate-upload.js";
import { listDocuments } from "./use-cases/list-documents.js";
import { mergeDocumentChunks } from "./use-cases/merge-document-chunks.js";
import { moveDocuments } from "./use-cases/move-documents.js";
import { prepareZipRange } from "./use-cases/prepare-zip-range.js";
import { renameExistingDocument } from "./use-cases/rename-document.js";
import { restoreExistingDocument } from "./use-cases/restore-document.js";
import { retryDocumentProcessing } from "./use-cases/retry-processing.js";
import { signFileUploadParts } from "./use-cases/sign-upload-parts.js";
import { streamDocument } from "./use-cases/stream-document.js";
import { terminateFileUpload } from "./use-cases/terminate-upload.js";
import { trashExistingDocument } from "./use-cases/trash-document.js";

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
  const folder = await createNewFolder({
    userId,
    name,
    parentId,
    source,
    connectorId,
    userParentId: req.user.rootFolderId.toString(),
  });
  await recordActivity(req, { action: "folder.created", target: documentTarget(folder) });
  return res.ok({
    message: "Folder Created Successfully",
    folder: { documentId: folder.documentId, name: folder.name },
  });
};

export const renameDocument = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const name = (req.body as RenameDocumentParams).name;
  const documentId = req.params.documentId as string;
  const previous = await renameExistingDocument({ userId, documentId, name });
  await recordActivity(req, {
    action: documentAction(previous, "renamed"),
    target: documentTarget({ ...previous, name }),
    metadata: { previousName: previous.name },
  });
  return res.ok({ message: "Folder renamed successfully" });
};

export const moveDocumentsToFolder = async (req: Request, res: Response) => {
  const { documentIds, targetParentId } = req.body as MoveDocumentsParams;
  const { moved, parentId } = await moveDocuments({ user: req.user, documentIds, targetParentId });
  for (const document of moved) {
    await recordActivity(req, {
      action: documentAction(document, "moved"),
      target: documentTarget(document),
      previousParentId: document.previousParentId,
    });
  }
  return res.ok({
    message: moved.length === 1 ? "Item moved successfully" : `${moved.length} items moved successfully`,
    moved: moved.map((document) => ({
      documentId: document.documentId,
      previousParentId: document.previousParentId,
    })),
    parentId,
  });
};

export const trashDocument = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const document = await trashExistingDocument({ userId, documentId });
  await recordActivity(req, { action: documentAction(document, "trashed"), target: documentTarget(document) });
  return res.ok({ message: "Document trashed successfully" });
};

export const hardDeleteDocument = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const document = await hardDeleteTrashedDocument({ userId, documentId });
  await recordActivity(req, { action: documentAction(document, "deleted"), target: documentTarget(document) });
  return res.ok({ message: "Document deleted successfully" });
};

export const restoreDocument = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const document = await restoreExistingDocument({ userId, documentId });
  await recordActivity(req, { action: documentAction(document, "restored"), target: documentTarget(document) });
  return res.ok({ message: "Document restored successfully" });
};

export const retryProcessing = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const document = await retryDocumentProcessing({ userId, documentId });
  await recordActivity(req, { action: "file.processing_retried", target: documentTarget(document) });
  return res.ok({ message: "Processing restarted" });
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

export const signUploadParts = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { partNumbers } = req.body as SignUploadPartsPayload;
  const parts = await signFileUploadParts({ id, userId: req.user._id, partNumbers });
  return res.ok({ message: "Upload parts signed", parts });
};

export const terminateUpload = async (req: Request, res: Response) => {
  const id = req.params.id as string;

  const userId = req.user._id;
  const upload = await terminateFileUpload({ id, userId });
  await recordActivity(req, {
    action: "upload.cancelled",
    target: {
      name: upload.name,
      type: "file",
      mimeType: upload.mimeType,
      source: upload.source === "drive" ? "GoogleDrive" : "uploaded",
      parentId: upload.parentId,
    },
  });
  return res.ok({ message: "Upload terminated" });
};

export const stitchDocument = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const userId = req.user._id;
  const { driveFileId } = req.body as StitchDocumentPayload;
  const document = await mergeDocumentChunks({ id, userId, driveFileId });
  await recordActivity(req, {
    action: "file.uploaded",
    target: documentTarget(document),
    metadata: { size: document.size },
  });
  if (document.source !== "GoogleDrive") void checkStorageAlert(userId);
  return res.ok({ message: "Document Created" });
};

export const getStoryboard = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const vtt = await getStoryboardVtt({ userId, documentId });
  res.setHeader("Content-Type", "text/vtt");
  return res.send(vtt);
};

export const getCaption = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const documentId = req.params.documentId as string;
  const vtt = await getCaptionVtt({ userId, documentId, index: Number(req.params.index) });
  res.setHeader("Content-Type", "text/vtt");
  res.setHeader("Cache-Control", "private, no-store");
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
    req.log.error({ err, documentId }, "Stream error");
    res.destroy(err);
  });
  stream.pipe(res);
};

export const getMyDownloadSource = async (req: Request, res: Response) => {
  const documentId = req.params.documentId as string;
  const source = await getDownloadSource({ userId: req.user._id, documentId });
  await recordActivity(req, {
    action: "file.downloaded",
    target: { id: documentId, name: source.name, type: "file", mimeType: source.mimeType },
    metadata: { size: source.size },
  });
  return res.ok({ message: "Download ready", source });
};

export const downloadMyDocument = async (req: Request, res: Response) => {
  const documentId = req.params.documentId as string;
  const { statusCode, headers, stream } = await downloadDocument({
    userId: req.user._id,
    documentId,
    range: req.headers.range,
  });
  res.writeHead(statusCode, headers);
  res.on("close", () => stream.destroy());
  stream.on("error", (err) => {
    req.log.error({ err, documentId }, "Download error");
    res.destroy(err);
  });
  stream.pipe(res);
};

export const createDocumentsZipPlan = async (req: Request, res: Response) => {
  const { documentIds, requestId } = req.body as ZipDocumentsParams;
  const zip = await createZipPlan({ userId: req.user._id, documentIds, requestId });
  await recordActivity(req, {
    action: "file.zip_downloaded",
    target: { name: zip.name, type: "file", mimeType: "application/zip" },
    metadata: { fileCount: zip.fileCount, size: zip.size },
  });
  return res.ok({ message: "ZIP ready", zip });
};

export const downloadDocumentsZipRange = async (req: Request, res: Response) => {
  const { plan, signature } = req.body as ZipRangeParams;
  const { layout, start, end, partial, name, openFileRange } = await prepareZipRange({
    userId: req.user._id,
    plan,
    signature,
    range: req.headers.range,
  });

  const headers: Record<string, string> = {
    "Content-Type": "application/zip",
    "Content-Length": String(end - start + 1),
    "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
  };
  if (partial) headers["Content-Range"] = `bytes ${start}-${end}/${layout.totalSize}`;
  res.writeHead(partial ? 206 : 200, headers);

  const controller = new AbortController();
  res.on("close", () => controller.abort());
  try {
    await writeZipRange({ layout, start, end, out: res, signal: controller.signal, openFileRange });
    res.end();
  } catch (err) {
    if (!controller.signal.aborted) req.log.error({ err }, "ZIP range failed");
    res.destroy(err instanceof Error ? err : undefined);
  }
};
