import type {
  PlanLimitKey,
  PlanLimits,
  UserLimitOverrides,
} from "@cloudvault/settings";
import type { SelectOption } from "@/components/shared/select-menu";
import {
  fromByteAmount,
  pickByteUnit,
  toByteAmount,
} from "@/features/shared/lib/bytes";
import { QUOTA_KEYS } from "@/features/shared/lib/limits";
import type { LimitOverridesFormValues } from "../schemas/limit-overrides.schema";

const BYTE_KEYS = ["storageBytes", "maxFileBytes"] as const;
const COUNT_KEYS = [
  "driveConnections",
  "maxSessions",
  "chatAttachmentsPerMessage",
  "trashRetentionDays",
] as const;

export const toLimitOverridesFormValues = (
  overrides: UserLimitOverrides,
  planLimits: PlanLimits,
): LimitOverridesFormValues => {
  const bytes = (key: (typeof BYTE_KEYS)[number]) => {
    const value = overrides[key];
    return value === undefined
      ? { amount: "", unit: pickByteUnit(planLimits[key]) }
      : toByteAmount(value);
  };
  const count = (key: (typeof COUNT_KEYS)[number]) =>
    overrides[key] === undefined ? "" : String(overrides[key]);
  const quota = (key: (typeof QUOTA_KEYS)[number]) => {
    const value = overrides[key];
    return {
      amount: value === undefined || value === null ? "" : String(value),
      unlimited: value === null,
    };
  };

  return {
    storageBytes: bytes("storageBytes"),
    maxFileBytes: bytes("maxFileBytes"),
    driveConnections: count("driveConnections"),
    maxSessions: count("maxSessions"),
    aiMessagesPerDay: quota("aiMessagesPerDay"),
    imageGenerationsPerDay: quota("imageGenerationsPerDay"),
    smartSearchesPerDay: quota("smartSearchesPerDay"),
    dictationsPerDay: quota("dictationsPerDay"),
    chatAttachmentsPerMessage: count("chatAttachmentsPerMessage"),
    trashRetentionDays: count("trashRetentionDays"),
    browser:
      overrides.browser === undefined
        ? "inherit"
        : overrides.browser
          ? "on"
          : "off",
  };
};

export const toLimitOverrides = (
  values: LimitOverridesFormValues,
): UserLimitOverrides => {
  const overrides: UserLimitOverrides = {};

  for (const key of BYTE_KEYS) {
    if (values[key].amount) overrides[key] = fromByteAmount(values[key]);
  }
  for (const key of COUNT_KEYS) {
    if (values[key]) overrides[key] = Number(values[key]);
  }
  for (const key of QUOTA_KEYS) {
    const { amount, unlimited } = values[key];
    if (unlimited) overrides[key] = null;
    else if (amount) overrides[key] = Number(amount);
  }
  if (values.browser !== "inherit") overrides.browser = values.browser === "on";

  return overrides;
};

export const planPrefillOverrides = (
  limits: PlanLimits,
  planLimits: PlanLimits,
): UserLimitOverrides =>
  Object.fromEntries(
    Object.entries(limits).filter(
      ([key, value]) => value !== planLimits[key as PlanLimitKey],
    ),
  );

export const browserOverrideOptions = (
  planDefault: boolean,
): SelectOption[] => [
  { value: "inherit", label: `Plan default (${planDefault ? "on" : "off"})` },
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
];
