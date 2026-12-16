"use client";

import { NOTIFICATION_TONE_ICON } from "@/features/shared/shell/notifications/lib/notifications";
import { useAnnouncementDismissalsHydrated } from "@/hooks/use-announcement-dismissals-hydrated";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { useAnnouncementDismissals } from "@/stores/use-announcement-dismissals";
import DismissAnnouncementButton from "./dismiss-announcement-button";
import { getAnnouncementKey } from "./lib/announcement";

export default function AnnouncementBanner() {
  const { data } = usePublicSettings();
  const hydrated = useAnnouncementDismissalsHydrated();
  const dismissed = useAnnouncementDismissals((state) => state.dismissed);
  const announcement = data?.settings.announcement;

  if (!hydrated || !announcement?.enabled || !announcement.message) {
    return null;
  }

  const key = getAnnouncementKey(announcement);
  if (dismissed.includes(key)) return null;

  const Icon = NOTIFICATION_TONE_ICON[announcement.tone];

  return (
    <div
      role="status"
      data-tone={announcement.tone}
      className="relative z-30 flex shrink-0 items-center gap-2.5 border-b border-info/30 bg-info-muted px-4 py-1 text-sm text-info-text data-[tone=success]:border-success/30 data-[tone=success]:bg-success-muted data-[tone=success]:text-success-text data-[tone=warning]:border-warning/30 data-[tone=warning]:bg-warning-muted data-[tone=warning]:text-warning-text"
    >
      <Icon className="size-4 shrink-0" />
      <p className="min-w-0 flex-1 text-pretty">{announcement.message}</p>
      <DismissAnnouncementButton announcementKey={key} />
    </div>
  );
}
