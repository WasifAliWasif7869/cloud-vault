import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { ACTIVITY_QUERY_KEY } from "./use-get-activity";

export const useActivityAddedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("activity-added", async () => {
    await queryClient.invalidateQueries({ queryKey: ACTIVITY_QUERY_KEY });
  });
};
