import { DocumentsListResponse } from "@/features/shared/types/documents";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { AxiosResponse } from "axios";
import { produce } from "immer";

export interface ThumbnailGeneratedPayload {
  documentId: string;
  thumbnail: string | null;
  meta?: Record<string, unknown>;
}

export const useThumbnailGeneratedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("thumbnail-generated", (event) => {
    const { documentId, thumbnail, meta } = event as ThumbnailGeneratedPayload;

    queryClient.setQueriesData<AxiosResponse<DocumentsListResponse>>(
      { queryKey: ["documents-list"] },
      (response) =>
        response &&
        produce(response, (draft) => {
          const file = draft.data.files.find(
            (file) => file.documentId === documentId,
          );
          if (!file) return;
          file.thumbnail = thumbnail;
          if (meta) Object.assign(file.meta, meta);
        }),
    );
  });
};
