import {
  pickUploadFiles,
  readDroppedFiles,
  type UploadEntry,
} from "@/features/shared/applications/upload-manager/lib/upload-manager";
import type { FolderTrail } from "@/features/shared/hooks/use-folder-destination";
import { useUploadReview } from "@/stores/use-upload-review";
import { formatBytes } from "@cloudvault/settings";
import { toast } from "sonner";

export const isFileDrag = (dataTransfer: DataTransfer) =>
  dataTransfer.types.includes("Files");

const rejectOversizedEntries = (
  entries: UploadEntry[],
  maxFileBytes: number | undefined,
) => {
  if (maxFileBytes === undefined) return entries;
  const oversized = entries.filter(({ file }) => file.size > maxFileBytes);
  if (oversized.length) {
    const limit = formatBytes(maxFileBytes);
    toast.error(
      oversized.length === 1
        ? `${oversized[0].file.name} is larger than your plan's ${limit} per-file limit.`
        : `${oversized.length} files are larger than your plan's ${limit} per-file limit: ${oversized.map(({ file }) => file.name).join(", ")}.`,
    );
  }
  return entries.filter(({ file }) => file.size <= maxFileBytes);
};

export const openUploadReviewFromPicker = async (
  trail: FolderTrail,
  maxFileBytes?: number,
) => {
  const entries = rejectOversizedEntries(await pickUploadFiles(), maxFileBytes);
  if (entries.length) useUploadReview.getState().open({ entries, trail });
};

export const openUploadReviewFromDrop = async (
  dataTransfer: DataTransfer,
  trail: FolderTrail,
  maxFileBytes?: number,
) => {
  const dropped = await readDroppedFiles(dataTransfer);
  const { skippedFolders } = dropped;
  const entries = rejectOversizedEntries(dropped.entries, maxFileBytes);
  if (skippedFolders) {
    toast.error(
      skippedFolders === 1
        ? "Folders can't be uploaded yet. Drop the files inside it instead."
        : `${skippedFolders} folders were skipped. Drop the files inside them instead.`,
    );
  }
  if (entries.length) useUploadReview.getState().open({ entries, trail });
};
