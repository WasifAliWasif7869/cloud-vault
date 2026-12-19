import type {
  FeatureFlags,
  FeatureKey,
  PlanLimits,
} from "@cloudvault/settings";
import { formatBytes } from "@cloudvault/settings";
import type { DailyUsageKey } from "@/hooks/use-get-usage";

export interface DailyUsageItem {
  key: DailyUsageKey;
  label: string;
  feature: FeatureKey;
}

export const DAILY_USAGE_ITEMS: DailyUsageItem[] = [
  { key: "aiMessagesPerDay", label: "AI messages", feature: "aiChat" },
  {
    key: "imageGenerationsPerDay",
    label: "AI images",
    feature: "imageGeneration",
  },
  {
    key: "smartSearchesPerDay",
    label: "Smart searches",
    feature: "smartSearch",
  },
  { key: "dictationsPerDay", label: "Voice dictations", feature: "dictation" },
];

export const getDailyUsageItems = (features: FeatureFlags) =>
  DAILY_USAGE_ITEMS.filter(
    (item) =>
      features[item.feature] &&
      (item.feature !== "imageGeneration" || features.aiChat),
  );

const plural = (count: number, one: string, many: string) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;

export const getPlanLimitRows = (
  limits: PlanLimits,
  features: FeatureFlags,
) => [
  {
    label: "Largest file you can upload",
    value: formatBytes(limits.maxFileBytes),
  },
  {
    label: "Signed-in devices",
    value: plural(limits.maxSessions, "device", "devices"),
  },
  ...(features.googleDrive
    ? [
        {
          label: "Google Drive accounts",
          value:
            limits.driveConnections === 0
              ? "Not included"
              : plural(limits.driveConnections, "account", "accounts"),
        },
      ]
    : []),
  ...(features.aiChat
    ? [
        {
          label: "Attachments per AI message",
          value:
            limits.chatAttachmentsPerMessage === 0
              ? "Not included"
              : plural(limits.chatAttachmentsPerMessage, "file", "files"),
        },
      ]
    : []),
  {
    label: "Trash keeps deleted files for",
    value: plural(limits.trashRetentionDays, "day", "days"),
  },
  ...(features.browser
    ? [
        {
          label: "Cloud browser",
          value: limits.browser ? "Included" : "Not included",
        },
      ]
    : []),
];
