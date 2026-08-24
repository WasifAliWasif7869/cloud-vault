import { apiEvents } from "@/features/shared/applications/upload-manager/lib/apis";
import { STORAGE_USAGE_QUERY_KEY } from "@/hooks/use-get-storage-usage";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

export const useStorageUsageEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("documents-deleted", async () => {
    await queryClient.invalidateQueries({ queryKey: STORAGE_USAGE_QUERY_KEY });
  });

  useEffect(() => {
    const invalidateStorageUsage = () => {
      queryClient.invalidateQueries({ queryKey: STORAGE_USAGE_QUERY_KEY });
    };
    apiEvents.addEventListener("document-uploaded", invalidateStorageUsage);
    return () => {
      apiEvents.removeEventListener(
        "document-uploaded",
        invalidateStorageUsage,
      );
    };
  }, [queryClient]);
};
