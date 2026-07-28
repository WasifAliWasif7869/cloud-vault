import { openDB } from "idb";
import { UploadJobRecord } from "../types";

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

export const saveUploadJobInDB = async (job: UploadJobRecord) => {
  const db = await initDB();
  await db.put(DOCUMENTS_STORE, job, job.id);
};

export const updateUploadJobInDB = async (
  id: string,
  updates: Partial<Omit<UploadJobRecord, "id" | "handler">>,
) => {
  const db = await initDB();
  const job: UploadJobRecord | undefined = await db.get(DOCUMENTS_STORE, id);
  if (!job) return;
  await db.put(DOCUMENTS_STORE, { ...job, ...updates }, id);
};

export const getUploadJobFromDB = async (id: string) => {
  const db = await initDB();
  return (await db.get(DOCUMENTS_STORE, id)) as UploadJobRecord | undefined;
};

export const getAllUploadJobsFromDB = async () => {
  const db = await initDB();
  return (await db.getAll(DOCUMENTS_STORE)) as UploadJobRecord[];
};

export const getUploadJobByHashFromDB = async (
  hash: string,
  excludeId?: string,
) => {
  const jobs = await getAllUploadJobsFromDB();
  return jobs.find((job) => job.hash === hash && job.id !== excludeId);
};

export const deleteUploadJobFromDB = async (id: string) => {
  const db = await initDB();
  await db.delete(DOCUMENTS_STORE, id);
};
