import type { IconChipProps } from "@/components/shared/icon-chip";
import {
  CircleCheckIcon,
  CircleXIcon,
  CloudIcon,
  CreditCardIcon,
  FileIcon,
  InboxIcon,
  InfoIcon,
  type LucideIcon,
  MegaphoneIcon,
  ShieldIcon,
  TriangleAlertIcon,
} from "lucide-react";

export type NotificationTone = "info" | "success" | "warning" | "error";
export type NotificationFilter = "unread" | "all";
export type NotificationCategory =
  "all" | "files" | "integrations" | "security" | "billing" | "updates";

export interface AppNotification {
  id: string;
  event: string;
  category: Exclude<NotificationCategory, "all">;
  title: string;
  message: string;
  tone: NotificationTone;
  documentId: string | null;
  fileName: string | null;
  mimeType: string | null;
  status: "processing" | "ready" | "failed" | null;
  action: "retryProcessing" | null;
  createdAt: string;
  readAt: string | null;
}

export const NOTIFICATIONS_QUERY_KEY = ["notifications"];
export const UNREAD_NOTIFICATIONS_QUERY_KEY = [
  ...NOTIFICATIONS_QUERY_KEY,
  "unread-count",
];

export const NOTIFICATION_FILTERS: { id: NotificationFilter; label: string }[] =
  [
    { id: "unread", label: "Unread" },
    { id: "all", label: "All" },
  ];

export const NOTIFICATION_CATEGORIES: {
  id: NotificationCategory;
  label: string;
  Icon: LucideIcon;
}[] = [
  { id: "all", label: "Everything", Icon: InboxIcon },
  { id: "files", label: "Files", Icon: FileIcon },
  { id: "integrations", label: "Google Drive", Icon: CloudIcon },
  { id: "security", label: "Security", Icon: ShieldIcon },
  { id: "billing", label: "Billing", Icon: CreditCardIcon },
  { id: "updates", label: "Announcements", Icon: MegaphoneIcon },
];

export const NOTIFICATION_TONE_ICON: Record<NotificationTone, LucideIcon> = {
  info: InfoIcon,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
  error: CircleXIcon,
};

export const NOTIFICATION_TONE_CHIP: Record<
  NotificationTone,
  NonNullable<IconChipProps["tone"]>
> = {
  info: "info",
  success: "success",
  warning: "warning",
  error: "destructive",
};
