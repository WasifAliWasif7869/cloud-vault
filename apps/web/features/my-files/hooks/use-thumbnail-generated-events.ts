import {
  DocumentItem,
  DocumentsListResponse,
} from "@/features/shared/types/documents";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { AxiosResponse } from "axios";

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
      (response) => {
        if (!response) return response;
        return {
          ...response,
          data: {
            ...response.data,
            files: response.data.files.map((file) =>
              file.documentId === documentId
                ? {
                    ...file,
                    thumbnail,
                    meta: (meta
                      ? { ...file.meta, ...meta }
                      : file.meta) as DocumentItem["meta"],
                  }
                : file,
            ),
          },
        };
      },
    );
  });
};
