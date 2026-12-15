import BrowserBookmarkModel from "../../../../db/models/browser-bookmark.model.js";
import { AppError } from "../../../../lib/app-error.js";
import type { CreateBookmarkParams } from "../browser.schema.js";
import type { BrowserBookmark } from "../browser.types.js";

export const createBrowserBookmark = async (
  userId: string,
  { title, url }: CreateBookmarkParams,
): Promise<BrowserBookmark> => {
  const existing = await BrowserBookmarkModel.findOneAndUpdate(
    { userId, url },
    { $set: { title } },
    { new: true },
  ).lean();

  if (existing) {
    return { bookmarkId: String(existing._id), title: existing.title, url: existing.url };
  }

  const count = await BrowserBookmarkModel.countDocuments({ userId });
  if (count >= 100) throw AppError.badRequest("You can keep up to 100 shortcuts");

  const bookmark = await BrowserBookmarkModel.create({ userId, title, url });
  return { bookmarkId: String(bookmark._id), title: bookmark.title, url: bookmark.url };
};
