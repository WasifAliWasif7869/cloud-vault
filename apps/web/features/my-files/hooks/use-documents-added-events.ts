import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";

export interface DocumentsAddedPayload {
  documentIds: string[];
}

export const useDocumentsAddedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("documents-added", async () => {
    await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
  });
};
