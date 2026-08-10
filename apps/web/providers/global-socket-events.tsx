"use client";

import { useSubscriptionUpdatedEvents } from "@/hooks/use-subscription-updated-events";

export default function GlobalSocketEvents() {
  useSubscriptionUpdatedEvents();

  return null;
}
