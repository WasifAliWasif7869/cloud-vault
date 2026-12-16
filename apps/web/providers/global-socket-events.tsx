"use client";

import { useBrowserTransferEvents } from "@/hooks/use-browser-transfer-events";
import { useNotificationEvents } from "@/hooks/use-notification-events";
import { useSettingsUpdatedEvents } from "@/hooks/use-settings-updated-events";
import { useSubscriptionUpdatedEvents } from "@/hooks/use-subscription-updated-events";

export default function GlobalSocketEvents() {
  useSubscriptionUpdatedEvents();
  useSettingsUpdatedEvents();
  useBrowserTransferEvents();
  useNotificationEvents();

  return null;
}
