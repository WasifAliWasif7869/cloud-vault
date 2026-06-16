import { openDB } from "idb";

const uploadsStore = "uploads";

/** A resumable upload persisted across reloads: the file handle plus the
 * metadata needed to continue uploading without re-picking the file. */
export interface StoredUpload {
  hash: string;
  handler: FileSystemFileHandle;
  progress: number;
  filename: string;
  size: number;
  mimeType: string;
  parentId: string | null;
  totalParts: number;
}

const getDB = async () => {
  try {
    const DB = await openDB("cloudVault", 2, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(uploadsStore)) {
          // Keyed by hash — the content hash uniquely identifies an upload.
          db.createObjectStore(uploadsStore, { keyPath: "hash" });
        }
      },
    });
    return DB;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const saveUpload = async (record: StoredUpload) => {
  const db = await getDB();
  if (!db) return;
  await db.put(uploadsStore, record);
};

export const updateUploadProgress = async (hash: string, progress: number) => {
  const db = await getDB();
  if (!db) return;
  const record = (await db.get(uploadsStore, hash)) as StoredUpload | undefined;
  if (!record) return;
  await db.put(uploadsStore, { ...record, progress });
};

export const getUpload = async (hash: string) => {
  const db = await getDB();
  if (!db) return null;
  return (await db.get(uploadsStore, hash)) as StoredUpload | undefined;
};

export const getAllUploads = async () => {
  const db = await getDB();
  if (!db) return [];
  return (await db.getAll(uploadsStore)) as StoredUpload[];
};

export const removeUpload = async (hash: string) => {
  const db = await getDB();
  if (!db) return;
  await db.delete(uploadsStore, hash);
};
