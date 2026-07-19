import {
  DocumentItem,
  DocumentsListResponse,
} from "@/features/shared/types/documents";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { AxiosResponse } from "axios";
import { produce } from "immer";

export interface DocumentsUpdatedPayload {
  documents: DocumentItem[];
}

export const useDocumentsUpdatedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("documents-updated", (event) => {
    const { documents } = event as DocumentsUpdatedPayload;
    const updates = new Map(documents.map((doc) => [doc.documentId, doc]));

    queryClient.setQueriesData<AxiosResponse<DocumentsListResponse>>(
      { queryKey: ["documents-list"] },
      (response) =>
        response &&
        produce(response, (draft) => {
          draft.data.files = draft.data.files.map(
            (file) => updates.get(file.documentId) ?? file,
          );
        }),
    );
  });
};
