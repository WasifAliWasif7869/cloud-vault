import type { PlanLimitKey, PlanLimits } from "@cloudvault/settings";
import { formatBytes } from "@cloudvault/settings";
import type { z } from "zod/v4";
import { formatQuota } from "@/lib/format";

export type LimitKind = "bytes" | "count" | "quota" | "toggle";

export interface LimitField {
  key: PlanLimitKey;
  label: string;
  kind: LimitKind;
  description: string;
}

export const LIMIT_FIELDS: LimitField[] = [
  {
    key: "storageBytes",
    label: "Storage",
    kind: "bytes",
    description: "Total space for uploaded files.",
  },
  {
    key: "maxFileBytes",
    label: "Max file size",
    kind: "bytes",
    description: "Largest single upload.",
  },
  {
    key: "driveConnections",
    label: "Google Drive accounts",
    kind: "count",
    description: "Connected Drive accounts. 0 turns it off.",
  },
  {
    key: "maxSessions",
    label: "Signed-in devices",
    kind: "count",
    description: "Devices that can stay signed in at once, from 1 to 100.",
  },
  {
    key: "aiMessagesPerDay",
    label: "AI messages a day",
    kind: "quota",
    description: "0 means not included.",
  },
  {
    key: "imageGenerationsPerDay",
    label: "Image generations a day",
    kind: "quota",
    description: "0 means not included.",
  },
  {
    key: "smartSearchesPerDay",
    label: "Smart searches a day",
    kind: "quota",
    description: "0 means not included.",
  },
  {
    key: "dictationsPerDay",
    label: "Dictations a day",
    kind: "quota",
    description: "0 means not included.",
  },
  {
    key: "chatAttachmentsPerMessage",
    label: "Attachments per AI message",
    kind: "count",
    description: "Between 0 and 20.",
  },
  {
    key: "trashRetentionDays",
    label: "Trash retention (days)",
    kind: "count",
    description: "Between 1 and 365 days.",
  },
  {
    key: "browser",
    label: "Cloud browser",
    kind: "toggle",
    description: "Secure browser that saves downloads to the vault.",
  },
];

export const QUOTA_KEYS = [
  "aiMessagesPerDay",
  "imageGenerationsPerDay",
  "smartSearchesPerDay",
  "dictationsPerDay",
] as const satisfies readonly PlanLimitKey[];
export type QuotaKey = (typeof QUOTA_KEYS)[number];

export const QUOTA_LABELS: Record<QuotaKey, string> = {
  aiMessagesPerDay: "AI messages",
  imageGenerationsPerDay: "Image generations",
  smartSearchesPerDay: "Smart searches",
  dictationsPerDay: "Dictations",
};

export const formatLimitValue = <K extends PlanLimitKey>(
  key: K,
  value: PlanLimits[K],
) => {
  const field = LIMIT_FIELDS.find((item) => item.key === key);
  if (field?.kind === "bytes") return formatBytes(value as number);
  if (field?.kind === "toggle") return value ? "On" : "Off";
  return formatQuota(value as number | null);
};

export const isWholeNumber = (value: string) => /^\d+$/.test(value.trim());

export const fieldPathFor = (key: string) => {
  const field = LIMIT_FIELDS.find((item) => item.key === key);
  return field?.kind === "bytes" || field?.kind === "quota"
    ? `${key}.amount`
    : key;
};

export function limitIssueMessage(issue: z.core.$ZodIssue) {
  if (issue.code === "too_big" && issue.origin === "number") {
    return `Use ${issue.maximum} or less`;
  }
  if (issue.code === "too_small" && issue.origin === "number") {
    return `Use ${issue.minimum} or more`;
  }
  return issue.message;
}
