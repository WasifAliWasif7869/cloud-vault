import {
  pickUploadFiles,
  readDroppedFiles,
} from "@/features/shared/applications/upload-manager/lib/upload-manager";
import type { FolderTrail } from "@/features/shared/hooks/use-folder-destination";
import { useUploadReview } from "@/stores/use-upload-review";
import { toast } from "sonner";

export const isFileDrag = (dataTransfer: DataTransfer) =>
  dataTransfer.types.includes("Files");

export const openUploadReviewFromPicker = async (trail: FolderTrail) => {
  const entries = await pickUploadFiles();
  if (entries.length) useUploadReview.getState().open({ entries, trail });
};

export const openUploadReviewFromDrop = async (
  dataTransfer: DataTransfer,
  trail: FolderTrail,
) => {
  const { entries, skippedFolders } = await readDroppedFiles(dataTransfer);
  if (skippedFolders) {
    toast.error(
      skippedFolders === 1
        ? "Folders can't be uploaded yet. Drop the files inside it instead."
        : `${skippedFolders} folders were skipped. Drop the files inside them instead.`,
    );
  }
  if (entries.length) useUploadReview.getState().open({ entries, trail });
};
