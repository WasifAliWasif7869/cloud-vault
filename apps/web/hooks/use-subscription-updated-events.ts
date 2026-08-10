import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";

export const useSubscriptionUpdatedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("subscription-updated", async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
  });
};
