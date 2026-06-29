import { UploadStore } from "@/features/shared/applications/upload-manager/types";
import { create } from "zustand";

export const useUploadStore = create<UploadStore>((set, get) => {
  return {
    files: [],
    addFile: async ({ id, handler, status, progress, speed }) => {
      const file = await handler.getFile();
      const newFile = {
        name: file.name,
        size: file.size,
        mimeType: file.type,
        status,
        speed,
        progress,
        id,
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
  };
});
