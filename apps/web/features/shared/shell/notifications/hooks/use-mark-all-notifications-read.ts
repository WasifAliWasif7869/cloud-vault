import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  restoreNotifications,
  setAllCachedNotificationsRead,
  snapshotNotifications,
} from "../lib/notification-cache";
import { NOTIFICATIONS_QUERY_KEY } from "../lib/notifications";

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => post<BaseApiResponse>("/notifications/read-all"),
    onMutate: async () => {
      const previous = await snapshotNotifications(queryClient);
      setAllCachedNotificationsRead(queryClient);
      return { previous };
    },
    onSettled: async (_response, error, _payload, context) => {
      if (error) restoreNotifications(queryClient, context?.previous);
      await queryClient.invalidateQueries({
        queryKey: NOTIFICATIONS_QUERY_KEY,
      });
    },
  });
};
