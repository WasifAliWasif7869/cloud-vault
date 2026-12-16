import type { PublicSettings } from "@cloudvault/settings";

export const getAnnouncementKey = ({
  tone,
  message,
}: PublicSettings["announcement"]) => `${tone}:${message}`;
