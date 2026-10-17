"use client";

import { useBrowserTransferEvents } from "@/hooks/use-browser-transfer-events";
import { useNotificationEvents } from "@/hooks/use-notification-events";
import { useSubscriptionUpdatedEvents } from "@/hooks/use-subscription-updated-events";

export default function GlobalSocketEvents() {
  useSubscriptionUpdatedEvents();
  useBrowserTransferEvents();
  useNotificationEvents();

  return null;
}
