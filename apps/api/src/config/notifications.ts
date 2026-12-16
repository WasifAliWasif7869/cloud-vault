import { getSettings } from "../lib/settings/index.js";

export const STORAGE_ALERT_THRESHOLD = 0.9;

export const NOTIFICATION_CHANNELS = ["email", "inApp"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const NOTIFICATION_CATEGORIES = [
  { id: "security", title: "Security", description: "Sign-ins and changes to your login details." },
  { id: "billing", title: "Billing", description: "Your plan, renewals and payments." },
  { id: "files", title: "Files & storage", description: "Video processing and storage space." },
  { id: "integrations", title: "Connected apps", description: "Google Drive connections and syncing." },
  { id: "updates", title: "Announcements", description: "News and service updates from the CloudVault team." },
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number]["id"];

type NotificationEventDefinition = {
  category: NotificationCategory;
  title: string;
  description: string;
  defaults: Record<NotificationChannel, boolean>;
  /** Channels that always deliver, so users can't miss account-critical alerts. */
  required?: NotificationChannel[];
};

export const NOTIFICATION_EVENTS = {
  newDeviceLogin: {
    category: "security",
    title: "New sign-in",
    description: "A device you haven't used before signs in to your account.",
    defaults: { email: true, inApp: true },
  },
  passwordChanged: {
    category: "security",
    title: "Password changed",
    description: "The password on your account is changed.",
    defaults: { email: true, inApp: false },
    required: ["email"],
  },
  emailChanged: {
    category: "security",
    title: "Email address changed",
    description: "The email address on your account is changed.",
    defaults: { email: true, inApp: false },
    required: ["email"],
  },
  subscriptionActivated: {
    category: "billing",
    title: "Plan started or changed",
    description: "You subscribe to a plan or switch to a different one.",
    defaults: { email: true, inApp: false },
  },
  subscriptionCancelScheduled: {
    category: "billing",
    title: "Plan cancelled",
    description: "Your plan is set to stop renewing at the end of the billing period.",
    defaults: { email: true, inApp: false },
  },
  subscriptionResumed: {
    category: "billing",
    title: "Plan resumed",
    description: "A cancelled plan is set to renew again.",
    defaults: { email: true, inApp: false },
  },
  subscriptionEnded: {
    category: "billing",
    title: "Plan ended",
    description: "Your paid plan ends and your account moves to the free plan.",
    defaults: { email: true, inApp: true },
  },
  paymentReceived: {
    category: "billing",
    title: "Payment received",
    description: "A renewal payment goes through.",
    defaults: { email: true, inApp: false },
  },
  paymentFailed: {
    category: "billing",
    title: "Payment failed",
    description: "A payment for your plan is declined.",
    defaults: { email: true, inApp: true },
    required: ["email"],
  },
  videoReady: {
    category: "files",
    title: "Video processing",
    description: "Progress while an uploaded video is prepared, and when it's ready to stream.",
    defaults: { email: false, inApp: true },
  },
  videoFailed: {
    category: "files",
    title: "Video processing failed",
    description: "An uploaded video can't be processed for streaming.",
    defaults: { email: true, inApp: true },
  },
  storageAlmostFull: {
    category: "files",
    title: "Storage almost full",
    description: `You've used ${STORAGE_ALERT_THRESHOLD * 100}% or more of your storage.`,
    defaults: { email: true, inApp: true },
  },
  driveDisconnected: {
    category: "integrations",
    title: "Google Drive disconnected",
    description: "Access to a connected Google Drive account is lost and needs reconnecting.",
    defaults: { email: true, inApp: true },
  },
  announcement: {
    category: "updates",
    title: "Announcements",
    description: "Service updates, maintenance windows and news from the CloudVault team.",
    defaults: { email: false, inApp: true },
  },
  driveSyncFailed: {
    category: "integrations",
    title: "Google Drive sync failed",
    description: "Syncing a connected Google Drive account or one of its files runs into an error.",
    defaults: { email: false, inApp: true },
  },
} as const satisfies Record<string, NotificationEventDefinition>;

export type NotificationEvent = keyof typeof NOTIFICATION_EVENTS;
export const NOTIFICATION_EVENT_IDS = Object.keys(NOTIFICATION_EVENTS) as [NotificationEvent, ...NotificationEvent[]];

export type NotificationPreferences = Partial<Record<NotificationEvent, Partial<Record<NotificationChannel, boolean>>>>;

export const getNotificationDefaults = (event: NotificationEvent): Record<NotificationChannel, boolean> => ({
  ...NOTIFICATION_EVENTS[event].defaults,
  ...getSettings().notificationDefaults[event],
});

export const isChannelRequired = (event: NotificationEvent, channel: NotificationChannel) =>
  (NOTIFICATION_EVENTS[event] as NotificationEventDefinition).required?.includes(channel) ?? false;

export const resolveNotificationChannels = (
  preferences: NotificationPreferences | null | undefined,
  event: NotificationEvent,
): Record<NotificationChannel, boolean> => {
  const saved = preferences?.[event];
  const defaults = getNotificationDefaults(event);
  return {
    email: isChannelRequired(event, "email") || (saved?.email ?? defaults.email),
    inApp: isChannelRequired(event, "inApp") || (saved?.inApp ?? defaults.inApp),
  };
};
