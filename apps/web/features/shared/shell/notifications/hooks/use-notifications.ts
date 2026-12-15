import { get } from "@/lib/axios";
import { useNotificationsPanel } from "@/stores/use-notifications-panel";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  type AppNotification,
  NOTIFICATIONS_QUERY_KEY,
} from "../lib/notifications";

interface GetNotificationsApiResponse extends BaseApiResponse {
  notifications: AppNotification[];
  nextCursor: string | null;
  unreadCount: number;
}

export const useNotifications = () => {
  const open = useNotificationsPanel((state) => state.open);
  const filter = useNotificationsPanel((state) => state.filter);
  const category = useNotificationsPanel((state) => state.category);
  const params = {
    filter,
    category: category === "all" ? undefined : category,
  };

  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, "list", params],
    queryFn: async () => {
      const response = await get<GetNotificationsApiResponse>(
        "/notifications",
        { params },
      );
      return response.data;
    },
    enabled: open,
    placeholderData: keepPreviousData,
  });
};
