import { openDB } from "idb";
import { DownloadJobRecord } from "../types";

const DB_NAME = "CloudVaultDownloads";
const DB_VERSION = 1;
const DOWNLOADS_STORE = "DOWNLOADS";

const initDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade: (db) => {
      if (!db.objectStoreNames.contains(DOWNLOADS_STORE)) {
        db.createObjectStore(DOWNLOADS_STORE);
      }
    },
  });
};

export const saveDownloadJobInDB = async (job: DownloadJobRecord) => {
  const db = await initDB();
  await db.put(DOWNLOADS_STORE, job, job.id);
};

export const updateDownloadJobInDB = async (
  id: string,
  updates: Partial<Omit<DownloadJobRecord, "id" | "handle">>,
) => {
  const db = await initDB();
  const job: DownloadJobRecord | undefined = await db.get(DOWNLOADS_STORE, id);
  if (!job) return;
  await db.put(DOWNLOADS_STORE, { ...job, ...updates }, id);
};

export const getDownloadJobFromDB = async (id: string) => {
  const db = await initDB();
  return (await db.get(DOWNLOADS_STORE, id)) as DownloadJobRecord | undefined;
};

export const getAllDownloadJobsFromDB = async () => {
  const db = await initDB();
  return (await db.getAll(DOWNLOADS_STORE)) as DownloadJobRecord[];
};

export const deleteDownloadJobFromDB = async (id: string) => {
  const db = await initDB();
  await db.delete(DOWNLOADS_STORE, id);
};
