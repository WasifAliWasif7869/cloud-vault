import mongoose, { type InferRawDocType } from "mongoose";

const browserBookmarkConfig = {
  userId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
  title: { type: String, required: true },
  url: { type: String, required: true },
} as const;

export type BrowserBookmarkModelType = InferRawDocType<typeof browserBookmarkConfig>;

const BrowserBookmarkSchema = new mongoose.Schema(browserBookmarkConfig, {
  timestamps: true,
  collection: "browser_bookmarks",
});

BrowserBookmarkSchema.index({ userId: 1, url: 1 }, { unique: true });
BrowserBookmarkSchema.index({ userId: 1, createdAt: -1 });

const BrowserBookmarkModel =
  (mongoose.models.BrowserBookmark as mongoose.Model<BrowserBookmarkModelType>) ||
  mongoose.model<BrowserBookmarkModelType>("BrowserBookmark", BrowserBookmarkSchema);

export default BrowserBookmarkModel;
