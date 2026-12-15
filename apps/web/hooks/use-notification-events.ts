import type { AppNotification } from "@/features/shared/shell/notifications/lib/notifications";
import { NOTIFICATIONS_QUERY_KEY } from "@/features/shared/shell/notifications/lib/notifications";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useNotificationsPanel } from "@/stores/use-notifications-panel";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type NotificationPayload = AppNotification;

export const useNotificationEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("notification", async (event) => {
    const { id, title, message, tone, status } = event as NotificationPayload;
    const isPanelOpen = useNotificationsPanel.getState().open;
    if (status !== "processing" && !isPanelOpen) {
      toast[tone](title, { id, description: message, duration: 8000 });
    }
    await queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
  });

  useSocketEvent("notifications-changed", async () => {
    await queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
  });
};
