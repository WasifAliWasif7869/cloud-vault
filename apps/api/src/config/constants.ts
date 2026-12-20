export const SESSION_ID_COOKIE_KEY = "sid";
export const PENDING_LOGIN_COOKIE_KEY = "pending_login";
export const PENDING_LOGIN_EXPIRY_TIME = 1000 * 15 * 60;
export const MAX_SIMPLE_FILES_SIZE = 5 * 1024 * 1024;
export const SESSION_EXPIRY_TIME = 1000 * 7 * 24 * 60 * 60;
export const USER_CACHE_EXPIRY_TIME = 1000 * 60 * 60 * 24;
export const SESSION_ACTIVITY_THROTTLE = 1000 * 5 * 60;
export const WEB_HOOK_EXPIRY_TIME = 1000 * 7 * 24 * 60 * 60;
export const OTP_EXPIRY_TIME = 1000 * 5 * 60;
export const OTP_LENGTH = 6;
export const DOCUMENT_CHUNK_SIZE = 5 * 1024 * 1024;
export const MAX_UPLOAD_PARTS = 10_000;
export const PART_SIGN_BATCH_LIMIT = 20;
export const TIMEZONE_HEADER = "x-timezone";
export const DEFAULT_TIMEZONE = "UTC";
export const PENDING_UPLOAD_GRACE_PERIOD = 1000 * 60 * 60 * 24;
export const ACTIVITY_RETENTION_PERIOD = 1000 * 60 * 60 * 24 * 90;
export const ACTIVITY_PAGE_SIZE = 100;
export const NOTIFICATION_PAGE_SIZE = 30;
export const NOTIFICATION_READ_RETENTION_PERIOD = 1000 * 60 * 60 * 24 * 30;
export const RECENT_DOCUMENTS_LIMIT = 100;
export const TEXT_EMBEDDING_MODEL = "Xenova/bge-m3";
export const TEXT_EMBEDDING_DIMENSIONS = 1024;
export const SPEECH_MODEL = "Xenova/whisper-small";
export const VISION_MODEL = "Xenova/clip-vit-large-patch14";
export const VISION_EMBEDDING_DIMENSIONS = 768;
export const MODEL_IDLE_TIMEOUT = 1000 * 5 * 60;
export const EMBEDDING_BATCH_SIZE = 8;
export const EMBEDDING_CHUNK_SIZE = 1200;
export const QDRANT_UPSERT_BATCH_SIZE = 64;
export const MAX_EMBEDDABLE_TEXT_SIZE = 5 * 1024 * 1024;
export const MAX_EMBEDDABLE_PDF_SIZE = 100 * 1024 * 1024;
export const MAX_EMBEDDABLE_IMAGE_SIZE = 50 * 1024 * 1024;
export const TRANSCRIBE_WINDOW_SECONDS = 600;
export const TRANSCRIBE_SILENCE_SEARCH_SECONDS = 60;
export const SILENCE_NOISE_DB = -35;
export const SILENCE_MIN_SECONDS = 0.3;
export const OCR_LANGUAGES = "eng+urd";
export const OCR_DPI = 300;
export const OCR_MIN_PAGE_TEXT_LENGTH = 20;
export const KEYFRAME_SCENE_THRESHOLD = 0.3;
export const KEYFRAME_MIN_GAP_SECONDS = 2;
export const KEYFRAME_FALLBACK_SECONDS = 15;
export const MAX_KEYFRAMES = 600;
export const QDRANT_TEXT_COLLECTION = "text_chunks";
export const QDRANT_VISUAL_COLLECTION = "visual_frames";
export const SEARCH_RESULT_LIMIT = 50;
export const SEARCH_MATCHES_PER_FILE = 3;
export const SEARCH_TEXT_MIN_SCORE = 0.5;
export const SEARCH_TEXT_MAX_SCORE = 0.8;
export const SEARCH_VISUAL_MIN_SCORE = 0.025;
export const SEARCH_VISUAL_MAX_SCORE = 0.08;
export const SEARCH_CAPTION_SOLO_MIN_SCORE = 0.55;
export const SEARCH_VISUAL_SOLO_MIN_SCORE = 0.06;
export const SEARCH_VISUAL_PROMPT_PREFIX = "a photo of ";
export const SEARCH_VISUAL_BASELINE_PROMPTS = [
  "a photo.",
  "an image.",
  "a picture.",
  "a video frame.",
  "a screenshot.",
  "a photo of something.",
];
export const SEARCH_MIN_CONFIDENCE = 0.35;
export const SEARCH_NAME_CONFIDENCE = 0.8;
export const CHAT_TITLE_MAX_LENGTH = 80;
export const CHAT_MESSAGE_MAX_LENGTH = 20_000;
export const CHAT_MAX_ATTACHMENTS = 5;
export const CHAT_LIST_LIMIT = 100;
export const CHAT_ATTACHMENT_MAX_CHARS = 400_000;
export const CHAT_MAX_ATTACHMENT_SIZE = 25 * 1024 * 1024;
export const CHAT_MAX_OUTPUT_TOKENS = 4096;
export const CHAT_FILES_CONTEXT_SHARE = 0.75;
export const CHAT_FIRST_TOKEN_TIMEOUT = 10_000;
export const CHAT_HEARTBEAT_INTERVAL = 15_000;
export const CHAT_MAX_TOOL_ROUNDS = 3;
export const CHAT_SEARCH_RESULT_LIMIT = 8;
export const CHAT_ACTIVITY_LIMIT = 15;
export const CHAT_IMAGE_PROMPT_MAX_LENGTH = 1000;
export const CHAT_IMAGE_URL_TTL = 24 * 60 * 60;
export const CHAT_IMAGE_SIZES = {
  square: { width: 1024, height: 1024 },
  landscape: { width: 1344, height: 768 },
  portrait: { width: 768, height: 1344 },
} as const;
export const CHAT_CHARS_PER_TOKEN = 3;
export const CHAT_MESSAGE_OVERHEAD_TOKENS = 4;
export const CHAT_CONTEXT_SAFETY_SHARE = 0.1;
export const CHAT_DEFAULT_CONTEXT_TOKENS = 32_768;
export const CHAT_CONTEXT_WINDOW_TTL = 6 * 60 * 60 * 1000;
export const CHAT_CONTEXT_WINDOW_RETRY_TTL = 5 * 60 * 1000;
export const CHAT_MODEL_INFO_TIMEOUT = 5000;
export const CHAT_HISTORY_BATCH_SIZE = 50;
export const CHAT_PROMPT_TOKEN_CAP = {
  groq: 6_000,
  openrouter: null,
} as const satisfies Record<"groq" | "openrouter", number | null>;

export const PROVIDERS = {
  GOOGLE: "google",
} as const;

export const DRIVE_FOLDER_MIME_TYPE = "application/vnd.google-apps.folder";

export const STRIPE_WEBHOOK_PATH = "/api/v1/webhooks/stripe";
export const ZIP_ROUTES_PATH = "/api/v1/documents/zip";
export const ZIP_PLAN_BODY_LIMIT = "5mb";
export const UPLOAD_INITIATE_PATH = "/api/v1/documents/initiate";
export const UPLOAD_INITIATE_BODY_LIMIT = "1mb";
export const COMPLETED_JOBS_RETENTION = { count: 100, age: 24 * 60 * 60 };
export const FAILED_JOBS_RETENTION = { count: 500, age: 7 * 24 * 60 * 60 };
export const RATE_LIMITS = {
  api: { limit: 1200, windowSeconds: 60 },
  session: { limit: 600, windowSeconds: 60 },
  signInIp: { limit: 20, windowSeconds: 15 * 60 },
  signInEmail: { limit: 10, windowSeconds: 15 * 60 },
  signInCode: { limit: 30, windowSeconds: 15 * 60 },
  signInCodeResend: { limit: 5, windowSeconds: 15 * 60 },
  signUpIp: { limit: 5, windowSeconds: 60 * 60 },
  verifyEmail: { limit: 10, windowSeconds: 15 * 60 },
  googleLoginIp: { limit: 30, windowSeconds: 15 * 60 },
  accountChange: { limit: 10, windowSeconds: 60 * 60 },
  adminCode: { limit: 5, windowSeconds: 15 * 60 },
  chatMessage: { limit: 20, windowSeconds: 60 },
  dictation: { limit: 20, windowSeconds: 60 },
  search: { limit: 60, windowSeconds: 60 },
  browserSession: { limit: 10, windowSeconds: 60 },
} as const;
