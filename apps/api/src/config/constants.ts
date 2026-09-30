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
export const TEXT_EMBEDDING_MODEL = "Xenova/bge-m3";
export const TEXT_EMBEDDING_DIMENSIONS = 1024;
export const SPEECH_MODEL = "Xenova/whisper-small";
export const VISION_MODEL = "Xenova/clip-vit-large-patch14";
export const VISION_EMBEDDING_DIMENSIONS = 768;
export const MODEL_IDLE_TIMEOUT = 1000 * 5 * 60; // 5 Minutes (ms)
export const EMBEDDING_BATCH_SIZE = 8;
export const EMBEDDING_CHUNK_SIZE = 1200; // characters
export const QDRANT_UPSERT_BATCH_SIZE = 64;
export const MAX_EMBEDDABLE_TEXT_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_EMBEDDABLE_PDF_SIZE = 100 * 1024 * 1024; // 100 MB
export const MAX_EMBEDDABLE_IMAGE_SIZE = 50 * 1024 * 1024; // 50 MB
export const TRANSCRIBE_WINDOW_SECONDS = 600; // 10 Minutes
export const TRANSCRIBE_SILENCE_SEARCH_SECONDS = 60;
export const SILENCE_NOISE_DB = -35;
export const SILENCE_MIN_SECONDS = 0.3;
export const OCR_LANGUAGES = "eng+urd";
export const OCR_DPI = 300;
export const OCR_MIN_PAGE_TEXT_LENGTH = 20; // characters
export const KEYFRAME_SCENE_THRESHOLD = 0.3; // ffmpeg scene score, 0-1
export const KEYFRAME_MIN_GAP_SECONDS = 2;
export const KEYFRAME_FALLBACK_SECONDS = 15;
export const MAX_KEYFRAMES = 600;
export const QDRANT_TEXT_COLLECTION = "text_chunks";
export const QDRANT_VISUAL_COLLECTION = "visual_frames";

export const PROVIDERS = {
  GOOGLE: "google",
} as const;

export const DRIVE_FOLDER_MIME_TYPE = "application/vnd.google-apps.folder";

export const STRIPE_WEBHOOK_PATH = "/api/v1/webhooks/stripe";
export const ZIP_ROUTES_PATH = "/api/v1/documents/zip";
export const ZIP_PLAN_BODY_LIMIT = "5mb";
