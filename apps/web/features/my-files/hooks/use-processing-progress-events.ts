import { DocumentsListResponse } from "@/features/shared/types/documents";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { AxiosResponse } from "axios";
import { produce } from "immer";

export interface ProcessingProgressPayload {
  documentIds: string[];
  progress: number;
}

export const useProcessingProgressEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("processing-progress", (event) => {
    const { documentIds, progress } = event as ProcessingProgressPayload;
    const ids = new Set(documentIds);

    queryClient.setQueriesData<AxiosResponse<DocumentsListResponse>>(
      { queryKey: ["documents-list"] },
      (response) =>
        response &&
        produce(response, (draft) => {
          for (const file of draft.data.files) {
            if (ids.has(file.documentId) && file.status === "processing") {
              file.progress = progress;
            }
          }
        }),
    );
  });
};
