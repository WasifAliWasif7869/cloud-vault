import { openDB } from "idb";

const fileHandlersStore = "file-handlers";
const getDB = async () => {
  try {
    const DB = await openDB("cloudVault", 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(fileHandlersStore)) {
          db.createObjectStore(fileHandlersStore);
        }
      },
    });
    return DB;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const addFileHandlers = async (
  items: {
    hash: string;
    handler: FileSystemHandle;
  }[],
) => {
  const db = await getDB();
  if (!db) return null;
  const tx = db.transaction(fileHandlersStore, "readwrite");
  for (const item of items) {
    tx.objectStore("file-handlers").put(item.handler, item.hash);
  }
  await tx.done;
};

export const getFileHandlers = async () => {
  const db = await getDB();
  if (!db) return null;
  return await db.getAll(fileHandlersStore);
};
