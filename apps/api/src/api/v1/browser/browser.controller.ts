import type { Request, Response } from "express";
import type {
  BookmarkParams,
  CancelTransferParams,
  ConnectTransportParams,
  ConsumeParams,
  CreateBookmarkParams,
  ImportHomeFilesParams,
  ListHomeParams,
  ResumeConsumerParams,
  SaveHomeFileParams,
  SessionParams,
  StartSessionParams,
} from "./browser.schema.js";
import { cancelTransfer } from "./browser-transfers.js";
import { connectBrowserTransport } from "./use-cases/connect-browser-transport.js";
import { consumeBrowserMedia, resumeBrowserConsumer } from "./use-cases/consume-browser-media.js";
import { createBrowserBookmark } from "./use-cases/create-browser-bookmark.js";
import { createBrowserTransport } from "./use-cases/create-browser-transport.js";
import { deleteBrowserBookmark } from "./use-cases/delete-browser-bookmark.js";
import { importBrowserFiles } from "./use-cases/import-browser-files.js";
import { listBrowserBookmarks } from "./use-cases/list-browser-bookmarks.js";
import { listBrowserHome } from "./use-cases/list-browser-home.js";
import { saveBrowserFile } from "./use-cases/save-browser-file.js";
import { startBrowserSession } from "./use-cases/start-browser-session.js";
import { stopBrowserSession } from "./use-cases/stop-browser-session.js";

export const startSession = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { mode } = req.body as StartSessionParams;
  const session = await startBrowserSession(userId, mode);
  return res.ok({ message: "Browser Session Ready!!", session });
};

export const stopSession = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { sessionId } = req.body as SessionParams;
  await stopBrowserSession(userId, sessionId);
  return res.ok({ message: "Browser Session Closed Successfully!!" });
};

export const createTransport = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { sessionId } = req.body as SessionParams;
  const { transport, inputUrl } = await createBrowserTransport(userId, sessionId);
  return res.ok({ message: "Browser Transport Created Successfully!!", transport, inputUrl });
};

export const connectTransport = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { sessionId, dtlsParameters } = req.body as ConnectTransportParams;
  await connectBrowserTransport(userId, sessionId, dtlsParameters);
  return res.ok({ message: "Browser Transport Connected Successfully!!" });
};

export const consumeMedia = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { sessionId, rtpCapabilities } = req.body as ConsumeParams;
  const consumers = await consumeBrowserMedia(userId, sessionId, rtpCapabilities);
  return res.ok({ message: "Browser Media Consumed Successfully!!", consumers });
};

export const resumeConsumer = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { sessionId, consumerId } = req.body as ResumeConsumerParams;
  await resumeBrowserConsumer(userId, sessionId, consumerId);
  return res.ok({ message: "Browser Consumer Resumed Successfully!!" });
};

export const listBookmarks = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const bookmarks = await listBrowserBookmarks(userId);
  return res.ok({ message: "Browser Shortcuts Fetched Successfully!!", bookmarks });
};

export const createBookmark = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const bookmark = await createBrowserBookmark(userId, req.body as CreateBookmarkParams);
  return res.ok({ message: "Browser Shortcut Saved Successfully!!", bookmark });
};

export const deleteBookmark = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { bookmarkId } = req.body as BookmarkParams;
  await deleteBrowserBookmark(userId, bookmarkId);
  return res.ok({ message: "Browser Shortcut Removed Successfully!!" });
};

export const listHome = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { sessionId, path } = req.body as ListHomeParams;
  const home = await listBrowserHome(userId, sessionId, path);
  return res.ok({ message: "Browser Files Fetched Successfully!!", ...home });
};

export const importHomeFiles = async (req: Request, res: Response) => {
  const userId = req.user._id;
  const { sessionId, documentIds } = req.body as ImportHomeFilesParams;
  const paths = await importBrowserFiles(userId, sessionId, documentIds);
  return res.ok({ message: "Files Added To The Browser Successfully!!", paths });
};

export const saveHomeFile = async (req: Request, res: Response) => {
  const { sessionId, path } = req.body as SaveHomeFileParams;
  const transfer = await saveBrowserFile(req.user, sessionId, path);
  return res.ok({ message: "Saving File To CloudVault!!", ...transfer });
};

export const cancelHomeSave = async (req: Request, res: Response) => {
  const { transferId } = req.body as CancelTransferParams;
  cancelTransfer(req.user._id.toString(), transferId);
  return res.ok({ message: "Save Cancelled!!" });
};
