import { useOfflineFiles } from "@/stores/use-offline-files";
import { useMemo } from "react";

export const useSortedOfflineFiles = () => {
  const files = useOfflineFiles((state) => state.files);
  return useMemo(
    () => Object.values(files).sort((a, b) => b.savedAt - a.savedAt),
    [files],
  );
};
