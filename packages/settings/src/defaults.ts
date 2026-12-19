import type { AppSettings, PlanLimits } from "./schema.js";

const MB = 1024 * 1024;
const GB = 1024 * MB;

const FREE_LIMITS: PlanLimits = {
  storageBytes: 3 * GB,
  maxFileBytes: 1 * GB,
  driveConnections: 1,
  maxSessions: 1,
  aiMessagesPerDay: 20,
  imageGenerationsPerDay: 3,
  smartSearchesPerDay: 50,
  dictationsPerDay: 20,
  chatAttachmentsPerMessage: 2,
  trashRetentionDays: 7,
  browser: false,
};

export const DEFAULT_SETTINGS: AppSettings = {
  plans: {
    free: {
      name: "Free",
      tagline: "Everything you need to get started.",
      enabled: true,
      price: 0,
      billingPeriod: "forever",
      stripePriceId: null,
      previousStripePriceIds: [],
      limits: FREE_LIMITS,
      extraHighlights: [],
    },
    pro: {
      name: "Pro",
      tagline: "More room and more AI for everyday work.",
      enabled: true,
      price: 500,
      billingPeriod: "month",
      stripePriceId: "price_1U06yIDKyXbf91vMj5e5Jdhg",
      previousStripePriceIds: [],
      limits: {
        storageBytes: 100 * GB,
        maxFileBytes: 10 * GB,
        driveConnections: 3,
        maxSessions: 3,
        aiMessagesPerDay: 300,
        imageGenerationsPerDay: 50,
        smartSearchesPerDay: null,
        dictationsPerDay: 200,
        chatAttachmentsPerMessage: 5,
        trashRetentionDays: 30,
        browser: true,
      },
      extraHighlights: [],
    },
    premium: {
      name: "Premium",
      tagline: "The most storage and the highest AI limits.",
      enabled: true,
      price: 1500,
      billingPeriod: "month",
      stripePriceId: "price_1U0FOWDKyXbf91vM8cOppGS1",
      previousStripePriceIds: [],
      limits: {
        storageBytes: 1000 * GB,
        maxFileBytes: 50 * GB,
        driveConnections: 10,
        maxSessions: 10,
        aiMessagesPerDay: 1000,
        imageGenerationsPerDay: 200,
        smartSearchesPerDay: null,
        dictationsPerDay: null,
        chatAttachmentsPerMessage: 10,
        trashRetentionDays: 60,
        browser: true,
      },
      extraHighlights: [],
    },
  },
  features: {
    signups: true,
    googleSignIn: true,
    googleDrive: true,
    smartSearch: true,
    aiChat: true,
    imageGeneration: true,
    dictation: true,
    browser: true,
  },
  maintenance: {
    enabled: false,
    message: "CloudVault is down for scheduled maintenance. We'll be back shortly.",
  },
  announcement: {
    enabled: false,
    tone: "info",
    message: "",
  },
  chat: {
    provider: "groq",
    model: "qwen/qwen3.8-27b",
    maxOutputTokens: 4096,
    messageMaxLength: 20_000,
    maxToolRounds: 3,
  },
  search: {
    resultLimit: 50,
    minConfidence: 0.35,
  },
  security: {
    sessionLifetimeDays: 7,
  },
  notificationDefaults: {},
};
