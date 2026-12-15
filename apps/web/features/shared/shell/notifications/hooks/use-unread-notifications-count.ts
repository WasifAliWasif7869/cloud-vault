import { get } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { UNREAD_NOTIFICATIONS_QUERY_KEY } from "../lib/notifications";

interface GetUnreadCountApiResponse extends BaseApiResponse {
  unreadCount: number;
}

export const useUnreadNotificationsCount = () =>
  useQuery({
    queryKey: UNREAD_NOTIFICATIONS_QUERY_KEY,
    queryFn: async () => {
      const response = await get<GetUnreadCountApiResponse>(
        "/notifications/unread-count",
      );
      return response.data.unreadCount;
    },
  });
