import type { PlanSettings } from "@cloudvault/settings";
import { fromByteAmount, toByteAmount } from "@/features/shared/lib/bytes";
import { fieldPathFor, QUOTA_KEYS } from "@/features/shared/lib/limits";
import type { PlanFormValues } from "../schemas/plan.schema";

const COUNT_KEYS = [
  "driveConnections",
  "maxSessions",
  "chatAttachmentsPerMessage",
  "trashRetentionDays",
] as const;

const toCount = (value: string) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

export const priceFromInput = (price: string) => Math.round(toCount(price));

export const toPlanFormValues = (plan: PlanSettings): PlanFormValues => ({
  name: plan.name,
  tagline: plan.tagline,
  enabled: plan.enabled,
  price: String(plan.price),
  limits: {
    storageBytes: toByteAmount(plan.limits.storageBytes),
    maxFileBytes: toByteAmount(plan.limits.maxFileBytes),
    driveConnections: String(plan.limits.driveConnections),
    maxSessions: String(plan.limits.maxSessions),
    aiMessagesPerDay: toQuota(plan.limits.aiMessagesPerDay),
    imageGenerationsPerDay: toQuota(plan.limits.imageGenerationsPerDay),
    smartSearchesPerDay: toQuota(plan.limits.smartSearchesPerDay),
    dictationsPerDay: toQuota(plan.limits.dictationsPerDay),
    chatAttachmentsPerMessage: String(plan.limits.chatAttachmentsPerMessage),
    trashRetentionDays: String(plan.limits.trashRetentionDays),
    browser: plan.limits.browser,
  },
  extraHighlights: plan.extraHighlights.map((text) => ({ text })),
});

function toQuota(value: number | null) {
  return { amount: value === null ? "" : String(value), unlimited: value === null };
}

export const toPlanSettings = (
  values: PlanFormValues,
  original: PlanSettings,
): PlanSettings => {
  const limits = { ...original.limits };
  limits.storageBytes = fromByteAmount(values.limits.storageBytes) || 0;
  limits.maxFileBytes = fromByteAmount(values.limits.maxFileBytes) || 0;
  for (const key of COUNT_KEYS) limits[key] = toCount(values.limits[key]);
  for (const key of QUOTA_KEYS) {
    const { amount, unlimited } = values.limits[key];
    limits[key] = unlimited ? null : toCount(amount);
  }
  limits.browser = values.limits.browser;

  return {
    ...original,
    name: values.name.trim(),
    tagline: values.tagline.trim(),
    enabled: values.enabled,
    price: priceFromInput(values.price),
    limits,
    extraHighlights: values.extraHighlights
      .map(({ text }) => text.trim())
      .filter(Boolean),
  };
};

export const formPathForPlanIssue = (path: PropertyKey[]) => {
  const [section, key, ...rest] = path.map(String);
  if (section === "limits" && key) return `limits.${fieldPathFor(key)}`;
  if (section === "extraHighlights" && key) return `extraHighlights.${key}.text`;
  return [section, key, ...rest].filter(Boolean).join(".");
};
