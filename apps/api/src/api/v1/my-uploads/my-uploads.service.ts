import { ListObjectsCommand } from "@aws-sdk/client-s3";
import { deleteFileFromBucket, s3Client } from "../../../lib/storage.js";

export const listUploads = async () => {
  const listCommand = new ListObjectsCommand({ Bucket: "data-nest" });
  const result = await s3Client.send(listCommand);
  return result.Contents ?? [];
};

/**
 * Removes a stored object from the bucket by its key.
 * Invoked by the `bucketFileCleaner` worker.
 */
export const cleanBucketFile = async (key: string) => {
  await deleteFileFromBucket(key);
};
