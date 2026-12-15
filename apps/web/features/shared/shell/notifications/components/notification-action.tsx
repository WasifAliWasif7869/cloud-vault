import type { AppNotification } from "../lib/notifications";
import NotificationProgress from "./notification-progress";
import RetryNotificationButton from "./retry-notification-button";

export default function NotificationAction({
  notification,
}: {
  notification: AppNotification;
}) {
  if (notification.status === "processing" && notification.documentId) {
    return <NotificationProgress documentId={notification.documentId} />;
  }
  if (notification.action === "retryProcessing" && notification.documentId) {
    return <RetryNotificationButton notification={notification} />;
  }
  return null;
}
