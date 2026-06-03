export const SESSION_ID_COOKIE_KEY = "sid";
export const MAX_SIMPLE_FILES_SIZE = 5 * 1024 * 1024;
export const SESSION_EXPIRY_TIME = 1000 * 7 * 24 * 60 * 60;
export const WEB_HOOK_EXPIRY_TIME = 1000 * 7 * 24 * 60 * 60;
export const OTP_EXPIRY_TIME = 1000 * 5 * 60;
export const OTP_LENGTH = 6;

export const PROVIDERS = {
  GOOGLE: "google",
} as const;
