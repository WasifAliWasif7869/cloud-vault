import { DocumentsListResponse } from "@/features/shared/types/documents";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { AxiosResponse } from "axios";
import { produce } from "immer";

export interface DocumentsDeletedPayload {
  documentIds: string[];
}

export const useDocumentsDeletedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("documents-deleted", (event) => {
    const { documentIds } = event as DocumentsDeletedPayload;
    const deletedIds = new Set(documentIds);

    queryClient.setQueriesData<AxiosResponse<DocumentsListResponse>>(
      { queryKey: ["documents-list"] },
      (response) =>
        response &&
        produce(response, (draft) => {
          draft.data.files = draft.data.files.filter(
            (file) => !deletedIds.has(file.documentId),
          );
        }),
    );
  });
};
