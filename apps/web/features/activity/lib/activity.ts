import type { IconChipProps } from "@/components/shared/icon-chip";
import type { DocumentItem } from "@/features/shared/types/documents";
import { formatDate } from "@/lib/date";
import { ROUTES } from "@/lib/routes";
import { isToday, isYesterday } from "date-fns";
import {
  ArchiveRestore,
  CreditCard,
  FilePen,
  FilePlus,
  FolderInput,
  FolderPlus,
  HardDrive,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  MonitorX,
  PencilLine,
  RefreshCw,
  RotateCcw,
  ShieldOff,
  Trash2,
  Unplug,
  UploadCloud,
  UserPen,
  UserPlus,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { ActivityItem } from "../hooks/use-get-activity";

export const ACTIVITY_CATEGORIES = [
  { value: "all", label: "All activity" },
  { value: "files", label: "Files" },
  { value: "security", label: "Security" },
  { value: "account", label: "Account" },
  { value: "integrations", label: "Integrations" },
  { value: "billing", label: "Billing" },
] as const;

export const ACTIVITY_CATEGORY_VALUES = ACTIVITY_CATEGORIES.map(
  (category) => category.value,
);

export type ActivityCategory = Exclude<
  (typeof ACTIVITY_CATEGORY_VALUES)[number],
  "all"
>;

type ActionMeta = {
  label: string;
  icon: LucideIcon;
  tone: NonNullable<IconChipProps["tone"]>;
};

export const ACTIVITY_ACTIONS = {
  "file.uploaded": { label: "Uploaded", icon: UploadCloud, tone: "brand" },
  "file.edited": { label: "Edited", icon: FilePen, tone: "info" },
  "file.renamed": { label: "Renamed", icon: PencilLine, tone: "info" },
  "file.trashed": { label: "Moved to trash", icon: Trash2, tone: "warning" },
  "file.restored": {
    label: "Restored",
    icon: ArchiveRestore,
    tone: "success",
  },
  "file.deleted": {
    label: "Permanently deleted",
    icon: Trash2,
    tone: "destructive",
  },
  "file.processing_retried": {
    label: "Retried processing for",
    icon: RotateCcw,
    tone: "neutral",
  },
  "file.moved": { label: "Moved", icon: FolderInput, tone: "info" },
  "folder.moved": {
    label: "Moved folder",
    icon: FolderInput,
    tone: "info",
  },
  "folder.created": {
    label: "Created folder",
    icon: FolderPlus,
    tone: "amber",
  },
  "folder.renamed": {
    label: "Renamed folder",
    icon: PencilLine,
    tone: "info",
  },
  "folder.trashed": {
    label: "Moved folder to trash",
    icon: Trash2,
    tone: "warning",
  },
  "folder.restored": {
    label: "Restored folder",
    icon: ArchiveRestore,
    tone: "success",
  },
  "folder.deleted": {
    label: "Permanently deleted folder",
    icon: Trash2,
    tone: "destructive",
  },
  "upload.cancelled": {
    label: "Cancelled upload of",
    icon: XCircle,
    tone: "neutral",
  },
  "auth.signed_up": {
    label: "Created your account",
    icon: UserPlus,
    tone: "brand",
  },
  "auth.signed_in": { label: "Signed in", icon: LogIn, tone: "success" },
  "auth.signed_out": { label: "Signed out", icon: LogOut, tone: "neutral" },
  "security.password_changed": {
    label: "Changed your password",
    icon: KeyRound,
    tone: "warning",
  },
  "security.session_revoked": {
    label: "Signed out a device",
    icon: MonitorX,
    tone: "warning",
  },
  "security.all_sessions_revoked": {
    label: "Signed out all other devices",
    icon: ShieldOff,
    tone: "warning",
  },
  "account.profile_updated": {
    label: "Updated your profile",
    icon: UserPen,
    tone: "info",
  },
  "account.email_changed": {
    label: "Changed your email",
    icon: Mail,
    tone: "warning",
  },
  "integration.drive_connected": {
    label: "Connected Google Drive",
    icon: HardDrive,
    tone: "success",
  },
  "integration.drive_renamed": {
    label: "Renamed Google Drive account to",
    icon: PencilLine,
    tone: "info",
  },
  "integration.drive_disconnected": {
    label: "Disconnected Google Drive",
    icon: Unplug,
    tone: "destructive",
  },
  "integration.drive_synced": {
    label: "Started a Google Drive resync",
    icon: RefreshCw,
    tone: "neutral",
  },
  "integration.drive_sync_completed": {
    label: "Synced changes from Google Drive",
    icon: RefreshCw,
    tone: "info",
  },
  "billing.subscribed": {
    label: "Subscribed to a plan",
    icon: CreditCard,
    tone: "brand",
  },
  "billing.subscription_cancelled": {
    label: "Cancelled your subscription",
    icon: CreditCard,
    tone: "destructive",
  },
  "billing.subscription_resumed": {
    label: "Resumed your subscription",
    icon: CreditCard,
    tone: "success",
  },
} as const satisfies Record<string, ActionMeta>;

export type ActivityAction = keyof typeof ACTIVITY_ACTIONS;

export const FALLBACK_ACTION: ActionMeta = {
  label: "Performed an action",
  icon: FilePlus,
  tone: "neutral",
};

export function getActionMeta(action: string): ActionMeta {
  return ACTIVITY_ACTIONS[action as ActivityAction] ?? FALLBACK_ACTION;
}

export function getDayLabel(date: string) {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return formatDate(date, "MMM d, yyyy");
}

export function groupActivitiesByDay(activities: ActivityItem[]) {
  const groups = new Map<string, ActivityItem[]>();
  for (const activity of activities) {
    const label = getDayLabel(activity.createdAt);
    const group = groups.get(label);
    if (group) group.push(activity);
    else groups.set(label, [activity]);
  }
  return Array.from(groups, ([label, items]) => ({ label, items }));
}

export function toIconDocument(target: NonNullable<ActivityItem["target"]>) {
  return {
    name: target.name,
    type: target.type === "folder" ? "folder" : "file",
    mimeType: target.mimeType ?? "",
    fileExtension: null,
    thumbnail: null,
    source: target.source,
  } as DocumentItem;
}

export function isDocumentTarget(activity: ActivityItem) {
  return activity.category === "files" && !!activity.target;
}

export function getLocationRoot(activity: ActivityItem) {
  return activity.target?.source === "GoogleDrive"
    ? { label: "Google Drive", href: ROUTES.GOOGLE_DRIVE }
    : { label: "My Files", href: ROUTES.MY_FILES };
}

export function getContextLabel(context: ActivityItem["context"]) {
  return [context.browser, context.os, context.ip].filter(Boolean).join(" • ");
}

export function getPreviousLocation(activity: ActivityItem) {
  const previous = activity.metadata.previousLocation;
  return Array.isArray(previous)
    ? (previous as ActivityItem["location"])
    : null;
}

export function getSyncSummary(activity: ActivityItem) {
  if (activity.action !== "integration.drive_sync_completed") return null;
  const count = (key: string) => Number(activity.metadata[key] ?? 0);
  return [
    ["added", count("added")],
    ["updated", count("updated")],
    ["removed", count("removed")],
  ]
    .filter(([, value]) => Number(value) > 0)
    .map(([label, value]) => `${value} ${label}`)
    .join(" · ");
}
