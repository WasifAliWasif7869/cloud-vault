import { openDB } from "idb";
import type { PersistStorage, StorageValue } from "zustand/middleware";

export const WINDOWS_STORAGE_KEY = "cloudvault-windows";
export const BROWSER_STORAGE_KEY = "cloudvault-browser";
export const FILES_TABLE_STORAGE_KEY = "cloudvault-files-table";
export const SHELL_LAYOUT_STORAGE_KEY = "cloudvault-shell-layout";
export const OFFLINE_FILES_STORAGE_KEY = "cloudvault-offline-files";
const OFFLINE_CACHE_PREFIX = "cloudvault-";

const DB_NAME = "CloudVaultDesktop";
const DB_VERSION = 1;
const SESSION_STORE = "SESSION";

const initDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade: (db) => {
      if (!db.objectStoreNames.contains(SESSION_STORE)) {
        db.createObjectStore(SESSION_STORE);
      }
    },
  });
};

export const createDesktopStorage = <S>(): PersistStorage<S> => ({
  getItem: async (name) => {
    try {
      const db = await initDB();
      return ((await db.get(SESSION_STORE, name)) as StorageValue<S>) ?? null;
    } catch (error) {
      console.error(error);
      return null;
    }
  },
  setItem: async (name, value) => {
    try {
      const db = await initDB();
      await db.put(SESSION_STORE, value, name);
    } catch (error) {
      console.error(error);
    }
  },
  removeItem: async (name) => {
    const db = await initDB();
    await db.delete(SESSION_STORE, name);
  },
});

const clearOfflineCaches = async () => {
  if (!("caches" in window)) return;
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith(OFFLINE_CACHE_PREFIX))
      .map((name) => caches.delete(name)),
  );
};

export const clearDesktopSession = async () => {
  try {
    const db = await initDB();
    await db.clear(SESSION_STORE);
    await clearOfflineCaches();
  } catch (error) {
    console.error(error);
  }
};
