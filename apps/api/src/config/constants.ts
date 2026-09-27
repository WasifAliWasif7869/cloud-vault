export const SESSION_ID_COOKIE_KEY = "sid";
export const MAX_SIMPLE_FILES_SIZE = 5 * 1024 * 1024; // 5 MB
export const SESSION_EXPIRY_TIME = 1000 * 7 * 24 * 60 * 60; // 7 Days (ms)
export const USER_CACHE_EXPIRY_TIME = 1000 * 60 * 60 * 24; // 1 Days (ms)
export const SESSION_ACTIVITY_THROTTLE = 1000 * 5 * 60; // 5 Minutes (ms)
export const WEB_HOOK_EXPIRY_TIME = 1000 * 7 * 24 * 60 * 60; // 7 Days (ms)
export const OTP_EXPIRY_TIME = 1000 * 5 * 60; // 5 Minutes
export const OTP_LENGTH = 6; // 6-Digit
export const DOCUMENT_CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB
export const TRASH_RETENTION_PERIOD = 10000; // 20 Days (ms)
export const SIGNED_URL_MAX_DURATION = 7 * 24 * 60 * 60; // 7 Days
export const TIMEZONE_HEADER = "x-timezone";
export const DEFAULT_TIMEZONE = "UTC";
export const PENDING_UPLOAD_GRACE_PERIOD = 1000 * 60 * 60 * 24; // 1 Day (ms)
export const ACTIVITY_RETENTION_PERIOD = 1000 * 60 * 60 * 24 * 90; // 90 Days (ms)
export const ACTIVITY_PAGE_SIZE = 100;
export const RECENT_DOCUMENTS_LIMIT = 100;

export const PROVIDERS = {
  GOOGLE: "google",
} as const;

export const DRIVE_FOLDER_MIME_TYPE = "application/vnd.google-apps.folder";

export const STRIPE_WEBHOOK_PATH = "/api/v1/webhooks/stripe";
export const ZIP_ROUTES_PATH = "/api/v1/documents/zip";
export const ZIP_PLAN_BODY_LIMIT = "5mb";
