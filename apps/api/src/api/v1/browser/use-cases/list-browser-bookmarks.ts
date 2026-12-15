import BrowserBookmarkModel from "../../../../db/models/browser-bookmark.model.js";
import type { BrowserBookmark } from "../browser.types.js";

export const listBrowserBookmarks = async (userId: string): Promise<BrowserBookmark[]> => {
  const bookmarks = await BrowserBookmarkModel.find({ userId }).sort({ createdAt: -1 }).lean();

  return bookmarks.map((bookmark) => ({
    bookmarkId: String(bookmark._id),
    title: bookmark.title,
    url: bookmark.url,
  }));
};
