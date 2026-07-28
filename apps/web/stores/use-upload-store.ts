import { getMimeType } from "@/features/shared/applications/upload-manager/lib/utility-functions";
import { UploadStore } from "@/features/shared/applications/upload-manager/types";
import { create } from "zustand";

export const useUploadStore = create<UploadStore>((set) => {
  return {
    files: [],
    addFile: async ({ id, handler, status, progress, speed, source }) => {
      const file = await handler.getFile();
      const mimeType = await getMimeType(file);
      const newFile = {
        name: file.name,
        size: file.size,
        mimeType,
        status,
        speed,
        progress,
        id,
        source,
      };
      return set((f) => {
        return { files: [...f.files, newFile] };
      });
    },
    updateFile: ({ id, ...rest }) =>
      set((prev) => {
        return {
          files: prev.files.map((f) => (f.id === id ? { ...f, ...rest } : f)),
        };
      }),
    removeFile: (id) =>
      set((prev) => {
        return { files: prev.files.filter((f) => f.id !== id) };
      }),
    restoreFile: (file) =>
      set((prev) => {
        return { files: [...prev.files, file] };
      }),
  };
});
