import type { UploadEntry } from "@/features/shared/applications/upload-manager/lib/upload-manager";
import type { FolderTrail } from "@/features/shared/hooks/use-folder-destination";
import { create } from "zustand";

export interface UploadReviewRequest {
  entries: UploadEntry[];
  trail: FolderTrail;
}

interface UploadReviewStore {
  request: UploadReviewRequest | null;
  open: (request: UploadReviewRequest) => void;
  close: () => void;
}

export const useUploadReview = create<UploadReviewStore>((set) => ({
  request: null,
  open: (request) => set({ request }),
  close: () => set({ request: null }),
}));
