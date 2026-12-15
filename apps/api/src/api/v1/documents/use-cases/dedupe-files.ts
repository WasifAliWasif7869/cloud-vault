import type mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel, { type FilesModelType } from "../../../../db/models/file.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { enqueueEmbeddingDeletion, enqueueFileEmbedding } from "../embeddings.shared.js";
import { fileBucketKeys, purgeFileFromBucket, syncFileCounts } from "../files.shared.js";

type StoredFile = FilesModelType & { _id: mongoose.Types.ObjectId };

type DuplicateGroup = {
  _id: string;
  fileIds: mongoose.Types.ObjectId[];
};

// Files are created before their document is stitched, so a freshly inserted
// record legitimately sits at refCount 0 for a moment. Only sweep older ones.
const ORPHAN_GRACE_PERIOD = 24 * 60 * 60 * 1000;

const mergeGroup = async (survivor: StoredFile, duplicates: StoredFile[]) => {
  const duplicateIds = duplicates.map((duplicate) => duplicate._id);

  // The survivor may not have had its thumbnail generated yet while a duplicate
  // has. Adopt those derived artifacts instead of deleting them.
  const donor = survivor.thumbnail ? null : duplicates.find((duplicate) => duplicate.thumbnail);
  if (donor) {
    await FileModel.updateOne(
      { _id: survivor._id },
      { $set: { thumbnail: donor.thumbnail, meta: donor.meta, status: donor.status } },
    );
  }

  await DocumentsModel.updateMany({ fileId: { $in: duplicateIds } }, { $set: { fileId: survivor._id } });
  await FileModel.deleteMany({ _id: { $in: duplicateIds } });
  await enqueueEmbeddingDeletion(duplicateIds);
  await enqueueFileEmbedding(donor ? { ...survivor, meta: donor.meta } : survivor);

  const { refCount, userCount } = await syncFileCounts(survivor._id);

  for (const duplicate of duplicates) {
    if (donor && duplicate._id.equals(donor._id)) {
      if (duplicate.bucketKey) await bucketFileCleaner.add("bucketFileCleaner", { key: duplicate.bucketKey });
      continue;
    }
    await purgeFileFromBucket(duplicate);
  }

  return { survivorId: survivor._id.toString(), merged: duplicates.length, refCount, userCount };
};

export const dedupeStoredFiles = async () => {
  const groups = await FileModel.aggregate<DuplicateGroup>([
    { $match: { hash: { $nin: [null, ""] } } },
    { $group: { _id: "$hash", fileIds: { $push: "$_id" }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ]);

  let mergedFiles = 0;
  for (const group of groups) {
    // Oldest record wins so the surviving bucket key is the longest-lived one.
    const candidates = (await FileModel.find({ _id: { $in: group.fileIds } })
      .sort({ createdAt: 1 })
      .lean()) as StoredFile[];
    const [survivor, ...duplicates] = candidates;
    if (!survivor || !duplicates.length) continue;

    const [error, result] = await tryFn(() => mergeGroup(survivor, duplicates));
    if (error) {
      console.error(`Failed to dedupe files for hash ${group._id}:`, error);
      continue;
    }
    mergedFiles += result?.merged ?? 0;
    console.info(
      `Deduped hash ${group._id}: merged ${result?.merged} file(s) into ${result?.survivorId} (refCount ${result?.refCount}, userCount ${result?.userCount})`,
    );
  }

  const orphans = (await FileModel.find({
    refCount: { $lte: 0 },
    createdAt: { $lt: new Date(Date.now() - ORPHAN_GRACE_PERIOD) },
  }).lean()) as StoredFile[];

  let purged = 0;
  for (const orphan of orphans) {
    const { refCount } = await syncFileCounts(orphan._id);
    if (refCount > 0) continue;
    await purgeFileFromBucket(orphan);
    await FileModel.deleteOne({ _id: orphan._id });
    await enqueueEmbeddingDeletion([orphan._id]);
    purged += 1;
  }

  return { groups: groups.length, mergedFiles, purged, reclaimedKeys: orphans.flatMap(fileBucketKeys).length };
};
