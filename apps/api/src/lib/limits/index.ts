import { type FeatureKey, type PlanLimits, resolveLimits } from "@cloudvault/settings";
import { toPlanId } from "../../config/plans.js";
import { redisClient } from "../../redis/index.js";
import { AppError } from "../app-error.js";
import { getSettings } from "../settings/index.js";

export const DAILY_QUOTAS = {
  aiMessagesPerDay: { label: "AI messages", unit: "messages" },
  imageGenerationsPerDay: { label: "AI images", unit: "images" },
  smartSearchesPerDay: { label: "Smart searches", unit: "searches" },
  dictationsPerDay: { label: "Voice dictations", unit: "recordings" },
} as const;
export type DailyQuotaKey = keyof typeof DAILY_QUOTAS;

const FEATURE_LABELS: Record<FeatureKey, string> = {
  signups: "Creating new accounts",
  googleSignIn: "Signing in with Google",
  googleDrive: "Google Drive",
  smartSearch: "Smart Search",
  aiChat: "Chat with AI",
  imageGeneration: "AI image generation",
  dictation: "Voice dictation",
  browser: "The cloud browser",
};

type LimitedUser = Pick<AuthUserType, "_id" | "subscription" | "limitOverrides">;

export const getUserLimits = (user: Pick<AuthUserType, "subscription" | "limitOverrides">): PlanLimits =>
  resolveLimits(getSettings().plans[toPlanId(user.subscription.id)], user.limitOverrides);

export const isFeatureEnabled = (feature: FeatureKey) => getSettings().features[feature];

export const assertFeatureEnabled = (feature: FeatureKey) => {
  if (!isFeatureEnabled(feature)) {
    throw AppError.forbidden(`${FEATURE_LABELS[feature]} is turned off right now.`);
  }
};

const usageDay = () => new Date().toISOString().slice(0, 10);
const usageKey = (userId: string, quota: DailyQuotaKey, day = usageDay()) => `usage:${userId}:${quota}:${day}`;
const USAGE_KEY_TTL_SECONDS = 2 * 24 * 60 * 60;

export const consumeDailyQuota = async (user: LimitedUser, quota: DailyQuotaKey, amount = 1) => {
  const limit = getUserLimits(user)[quota];
  if (limit === null) return;

  const { label, unit } = DAILY_QUOTAS[quota];
  if (limit === 0) throw AppError.forbidden(`${label} aren't included in your plan. Upgrade to use them.`);

  const key = usageKey(user._id, quota);
  const used = await redisClient.incrBy(key, amount);
  if (used === amount) await redisClient.expire(key, USAGE_KEY_TTL_SECONDS);
  if (used > limit) {
    await redisClient.decrBy(key, amount);
    throw new AppError(
      429,
      `You've used all ${limit.toLocaleString("en-US")} ${unit} for today. The limit resets at midnight UTC, or upgrade your plan for more.`,
    );
  }
};

export const releaseDailyQuota = async (userId: string, quota: DailyQuotaKey, amount = 1) => {
  const key = usageKey(userId, quota);
  const remaining = await redisClient.decrBy(key, amount);
  if (remaining < 0) await redisClient.set(key, "0", { KEEPTTL: true });
};

export const getDailyUsage = async (userId: string) => {
  const quotas = Object.keys(DAILY_QUOTAS) as DailyQuotaKey[];
  const values = await redisClient.mGet(quotas.map((quota) => usageKey(userId, quota)));
  return Object.fromEntries(quotas.map((quota, index) => [quota, Number(values[index] ?? 0)])) as Record<
    DailyQuotaKey,
    number
  >;
};

export const resetDailyUsage = async (userId: string) => {
  const quotas = Object.keys(DAILY_QUOTAS) as DailyQuotaKey[];
  await redisClient.del(quotas.map((quota) => usageKey(userId, quota)));
};

export const assertFileSizeAllowed = (user: LimitedUser, size: number) => {
  const { maxFileBytes } = getUserLimits(user);
  if (size > maxFileBytes) {
    throw AppError.badRequest(
      `This file is larger than your plan allows (${Math.round(maxFileBytes / 1024 / 1024).toLocaleString("en-US")} MB per file). Upgrade your plan to upload bigger files.`,
    );
  }
};
