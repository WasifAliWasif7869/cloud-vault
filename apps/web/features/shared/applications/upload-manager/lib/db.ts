import { openDB } from "idb";
import { AddFileParams } from "../types";

const DB_NAME = "CloudVault";
const DB_VERSION = 1;
const DOCUMENTS_STORE = "DOCUMENTS";

const initDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade: (db) => {
      if (!db.objectStoreNames.contains(DOCUMENTS_STORE)) {
        db.createObjectStore(DOCUMENTS_STORE);
      }
    },
  });
};

export const addFileInDB = async ({ handler, status, hash }: AddFileParams) => {
  const db = await initDB();

  await db.add(DOCUMENTS_STORE, {
    handler,
    status,
    hash,
  });
};
