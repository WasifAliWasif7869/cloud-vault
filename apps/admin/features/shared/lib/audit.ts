import type { AuditTargetType, SettingsChange } from "../types/audit";
import type { SelectOption } from "@/components/shared/select-menu";

export const AUDIT_TARGET_LABEL: Record<AuditTargetType, string> = {
  user: "User",
  settings: "Settings",
  queue: "Queue",
  file: "File",
  broadcast: "Broadcast",
  session: "Admin sign-in",
};

export const AUDIT_TARGET_FILTER_OPTIONS: SelectOption<
  AuditTargetType | "all"
>[] = [
  { value: "all", label: "Everything" },
  { value: "user", label: "Users" },
  { value: "settings", label: "Settings" },
  { value: "queue", label: "Queues" },
  { value: "file", label: "Files" },
  { value: "broadcast", label: "Broadcasts" },
  { value: "session", label: "Admin sign-ins" },
];

export const getSettingsChanges = (details: unknown) => {
  if (!details || typeof details !== "object") return null;
  const changes = (details as { changes?: unknown }).changes;
  return Array.isArray(changes) ? (changes as SettingsChange[]) : null;
};

export const formatChangeValue = (value: unknown) => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value === "" ? '""' : value;
  return JSON.stringify(value);
};
