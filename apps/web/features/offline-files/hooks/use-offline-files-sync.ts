import type { DocumentsDeletedPayload } from "@/features/my-files/hooks/use-documents-deleted-events";
import type { DocumentsUpdatedPayload } from "@/features/my-files/hooks/use-documents-updated-events";
import type { DocumentsListResponse } from "@/features/shared/types/documents";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";
import { useEffect } from "react";
import { removeOfflineFile, syncOfflineFile } from "../lib/offline-files";

export const useOfflineFilesSync = () => {
  const queryClient = useQueryClient();

  useSocketEvent("documents-updated", (event) => {
    const { documents } = event as DocumentsUpdatedPayload;
    documents.forEach(syncOfflineFile);
  });

  useSocketEvent("documents-deleted", (event) => {
    const { documentIds } = event as DocumentsDeletedPayload;
    documentIds.forEach((documentId) => void removeOfflineFile(documentId));
  });

  useEffect(
    () =>
      queryClient.getQueryCache().subscribe((event) => {
        if (event.type !== "updated" || event.action.type !== "success") return;
        if (event.query.queryKey[0] !== "documents-list") return;
        const response = event.query.state.data as
          | AxiosResponse<DocumentsListResponse>
          | undefined;
        response?.data.files.forEach(syncOfflineFile);
      }),
    [queryClient],
  );
};
