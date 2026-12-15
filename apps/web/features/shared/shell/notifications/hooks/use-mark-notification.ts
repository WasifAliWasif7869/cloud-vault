import { patch } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  restoreNotifications,
  setCachedNotificationRead,
  snapshotNotifications,
} from "../lib/notification-cache";
import { NOTIFICATIONS_QUERY_KEY } from "../lib/notifications";

export const useMarkNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, read }: { id: string; read: boolean }) =>
      patch<BaseApiResponse>(`/notifications/${id}`, { read }),
    onMutate: async ({ id, read }) => {
      const previous = await snapshotNotifications(queryClient);
      setCachedNotificationRead(queryClient, id, read);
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
