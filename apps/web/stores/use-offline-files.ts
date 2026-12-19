import type { DocumentItem } from "@/features/shared/types/documents";
import {
  createDesktopStorage,
  OFFLINE_FILES_STORAGE_KEY,
} from "@/lib/desktop-session";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface OfflineFile {
  document: DocumentItem;
  urls: string[];
  bytes: number;
  savedAt: number;
}

export interface OfflineSaveProgress {
  received: number;
  total: number;
}

interface OfflineFilesStore {
  files: Record<string, OfflineFile>;
  saving: Record<string, OfflineSaveProgress>;
  setSaving: (documentId: string, progress: OfflineSaveProgress | null) => void;
  addFile: (file: OfflineFile) => void;
  updateDocument: (document: DocumentItem) => void;
  removeFile: (documentId: string) => void;
}

export const useOfflineFiles = create<OfflineFilesStore>()(
  persist(
    (set) => ({
      files: {},
      saving: {},
      setSaving: (documentId, progress) =>
        set((state) => {
          const { [documentId]: _, ...saving } = state.saving;
          return { saving: progress ? { ...saving, [documentId]: progress } : saving };
        }),
      addFile: (file) =>
        set((state) => ({
          files: { ...state.files, [file.document.documentId]: file },
        })),
      updateDocument: (document) =>
        set((state) => {
          const file = state.files[document.documentId];
          if (!file) return state;
          return {
            files: {
              ...state.files,
              [document.documentId]: { ...file, document },
            },
          };
        }),
      removeFile: (documentId) =>
        set((state) => {
          const { [documentId]: _, ...files } = state.files;
          return { files };
        }),
    }),
    {
      name: OFFLINE_FILES_STORAGE_KEY,
      storage: createDesktopStorage(),
      skipHydration: true,
      partialize: ({ files }) => ({ files }),
    },
  ),
);
