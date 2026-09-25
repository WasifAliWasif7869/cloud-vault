"use client";

import { useBrowserTransferEvents } from "@/hooks/use-browser-transfer-events";
import { useSubscriptionUpdatedEvents } from "@/hooks/use-subscription-updated-events";

export default function GlobalSocketEvents() {
  useSubscriptionUpdatedEvents();
  useBrowserTransferEvents();

  return null;
}
