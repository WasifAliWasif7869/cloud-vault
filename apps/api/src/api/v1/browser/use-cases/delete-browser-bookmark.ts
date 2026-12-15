import BrowserBookmarkModel from "../../../../db/models/browser-bookmark.model.js";
import { AppError } from "../../../../lib/app-error.js";

export const deleteBrowserBookmark = async (userId: string, bookmarkId: string) => {
  const deleted = await BrowserBookmarkModel.findOneAndDelete({ _id: bookmarkId, userId }).lean();
  if (!deleted) throw AppError.notFound("Shortcut not found");
};
