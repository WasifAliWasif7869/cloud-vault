import { formatBytes } from "./format.js";
import type { FeatureFlags, PlanLimits, PlanSettings, UserLimitOverrides } from "./schema.js";

const perDay = (quota: number | null, unit: string, unlimited: string) =>
  quota === null ? unlimited : `${quota.toLocaleString("en-US")} ${unit} a day`;

export const resolveLimits = (plan: PlanSettings, overrides?: UserLimitOverrides | null): PlanLimits => ({
  ...plan.limits,
  ...Object.fromEntries(Object.entries(overrides ?? {}).filter(([, value]) => value !== undefined)),
});

export const describePlan = (plan: PlanSettings, features: FeatureFlags): string[] => {
  const { limits } = plan;
  const highlights = [
    `${formatBytes(limits.storageBytes)} of storage`,
    `Upload files up to ${formatBytes(limits.maxFileBytes)} each`,
    "Preview and stream photos, videos, audio, PDFs and documents",
    `Deleted files stay in Trash for ${limits.trashRetentionDays} days`,
  ];

  if (features.smartSearch && limits.smartSearchesPerDay !== 0) {
    highlights.push(
      `Smart Search across documents, speech in audio and video, and what's in your photos: ${perDay(limits.smartSearchesPerDay, "searches", "unlimited searches")}`,
    );
  }
  if (features.aiChat && limits.aiMessagesPerDay !== 0) {
    highlights.push(`Chat with AI: ${perDay(limits.aiMessagesPerDay, "messages", "unlimited messages")}`);
    if (limits.chatAttachmentsPerMessage > 0) {
      highlights.push(
        `Attach up to ${limits.chatAttachmentsPerMessage} ${limits.chatAttachmentsPerMessage === 1 ? "file" : "files"} to each AI message`,
      );
    }
  }
  if (features.aiChat && features.imageGeneration && limits.imageGenerationsPerDay !== 0) {
    highlights.push(`AI image generation: ${perDay(limits.imageGenerationsPerDay, "images", "unlimited images")}`);
  }
  if (features.dictation && limits.dictationsPerDay !== 0) {
    highlights.push(`Voice dictation: ${perDay(limits.dictationsPerDay, "recordings", "unlimited recordings")}`);
  }
  if (features.googleDrive && limits.driveConnections > 0) {
    highlights.push(
      `Sync ${limits.driveConnections} Google Drive ${limits.driveConnections === 1 ? "account" : "accounts"}`,
    );
  }
  highlights.push(`Stay signed in on ${limits.maxSessions} ${limits.maxSessions === 1 ? "device" : "devices"} at once`);
  if (features.browser && limits.browser) {
    highlights.push("Secure cloud browser that saves downloads straight to your vault");
  }

  return [...highlights, ...plan.extraHighlights];
};
