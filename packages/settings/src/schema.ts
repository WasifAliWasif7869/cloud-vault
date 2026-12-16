import { z } from "zod";

export const PLAN_IDS = ["free", "pro", "premium"] as const;
export type PlanId = (typeof PLAN_IDS)[number];
export const PAID_PLAN_IDS = ["pro", "premium"] as const;
export type PaidPlanId = (typeof PAID_PLAN_IDS)[number];

const count = z.number().int().min(0);
const dailyQuota = count.nullable();

export const planLimitsSchema = z.object({
  storageBytes: z.number().int().positive(),
  maxFileBytes: z.number().int().positive(),
  driveConnections: count,
  aiMessagesPerDay: dailyQuota,
  imageGenerationsPerDay: dailyQuota,
  smartSearchesPerDay: dailyQuota,
  dictationsPerDay: dailyQuota,
  chatAttachmentsPerMessage: z.number().int().min(0).max(20),
  trashRetentionDays: z.number().int().min(1).max(365),
  browser: z.boolean(),
});
export type PlanLimits = z.infer<typeof planLimitsSchema>;
export type PlanLimitKey = keyof PlanLimits;

export const planSchema = z.object({
  name: z.string().trim().min(1).max(40),
  tagline: z.string().trim().max(120),
  enabled: z.boolean(),
  price: z.number().int().min(0),
  billingPeriod: z.enum(["forever", "month"]),
  stripePriceId: z.string().nullable(),
  previousStripePriceIds: z.array(z.string()),
  limits: planLimitsSchema,
  extraHighlights: z.array(z.string().trim().min(1).max(120)).max(8),
});
export type PlanSettings = z.infer<typeof planSchema>;

export const featuresSchema = z.object({
  signups: z.boolean(),
  googleSignIn: z.boolean(),
  googleDrive: z.boolean(),
  smartSearch: z.boolean(),
  aiChat: z.boolean(),
  imageGeneration: z.boolean(),
  dictation: z.boolean(),
  browser: z.boolean(),
});
export type FeatureFlags = z.infer<typeof featuresSchema>;
export type FeatureKey = keyof FeatureFlags;

export const maintenanceSchema = z.object({
  enabled: z.boolean(),
  message: z.string().trim().max(500),
});

export const announcementSchema = z.object({
  enabled: z.boolean(),
  tone: z.enum(["info", "success", "warning"]),
  message: z.string().trim().max(280),
});

export const CHAT_PROVIDERS = ["groq", "openrouter"] as const;

export const chatSettingsSchema = z.object({
  provider: z.enum(CHAT_PROVIDERS),
  model: z.string().trim().min(1).max(120),
  maxOutputTokens: z.number().int().min(256).max(32_768),
  historyLimit: z.number().int().min(2).max(200),
  messageMaxLength: z.number().int().min(100).max(100_000),
  maxToolRounds: z.number().int().min(0).max(10),
});

export const searchSettingsSchema = z.object({
  resultLimit: z.number().int().min(5).max(200),
  minConfidence: z.number().min(0).max(1),
});

export const securitySettingsSchema = z.object({
  sessionLifetimeDays: z.number().int().min(1).max(90),
});

export const notificationDefaultSchema = z.object({
  email: z.boolean(),
  inApp: z.boolean(),
});

export const appSettingsSchema = z.object({
  plans: z.object({
    free: planSchema,
    pro: planSchema,
    premium: planSchema,
  }),
  features: featuresSchema,
  maintenance: maintenanceSchema,
  announcement: announcementSchema,
  chat: chatSettingsSchema,
  search: searchSettingsSchema,
  security: securitySettingsSchema,
  notificationDefaults: z.record(z.string(), notificationDefaultSchema),
});
export type AppSettings = z.infer<typeof appSettingsSchema>;

export const SETTINGS_SECTIONS = [
  "plans",
  "features",
  "maintenance",
  "announcement",
  "chat",
  "search",
  "security",
  "notificationDefaults",
] as const satisfies readonly (keyof AppSettings)[];
export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];

export const userLimitOverridesSchema = planLimitsSchema.partial();
export type UserLimitOverrides = z.infer<typeof userLimitOverridesSchema>;

export const NOTIFICATION_TONES_FOR_BROADCAST = ["info", "success", "warning"] as const;
