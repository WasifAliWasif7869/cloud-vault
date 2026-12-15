import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { produce } from "immer";
import {
  type AppNotification,
  NOTIFICATIONS_QUERY_KEY,
  UNREAD_NOTIFICATIONS_QUERY_KEY,
} from "./notifications";

interface NotificationListData {
  notifications: AppNotification[];
  unreadCount: number;
}

type NotificationsSnapshot = [QueryKey, unknown][];

const LIST_QUERY_KEY = [...NOTIFICATIONS_QUERY_KEY, "list"];

export const snapshotNotifications = async (
  queryClient: QueryClient,
): Promise<NotificationsSnapshot> => {
  await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
  return queryClient.getQueriesData({ queryKey: NOTIFICATIONS_QUERY_KEY });
};

export const restoreNotifications = (
  queryClient: QueryClient,
  snapshot: NotificationsSnapshot | undefined,
) => {
  for (const [queryKey, data] of snapshot ?? []) {
    queryClient.setQueryData(queryKey, data);
  }
};

const updateCachedLists = (
  queryClient: QueryClient,
  update: (notification: AppNotification) => void,
) => {
  queryClient.setQueriesData<NotificationListData>(
    { queryKey: LIST_QUERY_KEY },
    (data) =>
      data &&
      produce(data, (draft) => {
        draft.notifications.forEach(update);
      }),
  );
};

export const setCachedNotificationRead = (
  queryClient: QueryClient,
  id: string,
  read: boolean,
) => {
  const cached = queryClient
    .getQueriesData<NotificationListData>({ queryKey: LIST_QUERY_KEY })
    .flatMap(([, data]) => data?.notifications ?? [])
    .find((notification) => notification.id === id);
  const readAt = read ? new Date().toISOString() : null;

  updateCachedLists(queryClient, (notification) => {
    if (notification.id === id) notification.readAt = readAt;
  });
  if (!cached || !cached.readAt === !read) return;
  queryClient.setQueryData<number>(UNREAD_NOTIFICATIONS_QUERY_KEY, (count) =>
    count === undefined ? count : Math.max(count + (read ? -1 : 1), 0),
  );
};

export const setAllCachedNotificationsRead = (queryClient: QueryClient) => {
  const readAt = new Date().toISOString();
  updateCachedLists(queryClient, (notification) => {
    notification.readAt ??= readAt;
  });
  queryClient.setQueryData<number>(UNREAD_NOTIFICATIONS_QUERY_KEY, 0);
};
