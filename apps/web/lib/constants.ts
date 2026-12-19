export const BACKEND_URL = process.env.NEXT_PUBLIC_BASE_BACKEND_URL!;
export const ADMIN_APP_URL = process.env.NEXT_PUBLIC_ADMIN_APP_URL!;
export const API_BASE_URL = `${BACKEND_URL}/api/v1`;
export const FARO_COLLECTOR_URL = process.env.NEXT_PUBLIC_FARO_URL;

export const APP_BACKGROUND_COLOR = "#17141f";
export const SERVICE_WORKER_URL = "/sw.js";

export const SESSION_ID_COOKIE_KEY = "sid";

export const MAX_SIMPLE_FILES_SIZE = 5 * 1024 * 1024;

export const UPLOAD_CHUNK_SIZE = 5 * 1024 * 1024;

export const EMAIL_OTP_LENGTH = 6;
export const EMAIL_OTP_RESEND_SECONDS = 2 * 60;
export const EMAIL_OTP_EXPIRY_MINUTES = 5;
