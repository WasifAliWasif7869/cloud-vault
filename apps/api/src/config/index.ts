const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

const COMPUTE_BACKENDS = ["local", "modal"] as const;

const parseComputeBackend = (value: string) => {
  const backend = COMPUTE_BACKENDS.find((candidate) => candidate === value);
  if (!backend) throw new Error(`COMPUTE_BACKEND must be one of ${COMPUTE_BACKENDS.join(", ")}, got "${value}"`);
  return backend;
};

const computeBackend = parseComputeBackend(process.env.COMPUTE_BACKEND ?? "local");

const parseTrustProxy = (value: string | undefined): boolean | number | string[] => {
  if (value === undefined || value === "true") return true;
  if (value === "false") return false;
  if (/^\d+$/.test(value)) return Number(value);
  return value.split(",").map((entry) => entry.trim());
};

export const config = {
  port: process.env.PORT ?? "4000",
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  metricsPort: Number(process.env.METRICS_PORT ?? "9464"),
  embedMetricsPort: Number(process.env.EMBED_METRICS_PORT ?? "9465"),
  serviceName: process.env.OTEL_SERVICE_NAME || "backend",
  logLevel: process.env.LOG_LEVEL || "info",
  logPretty: process.env.NODE_ENV !== "production",
  otlpEndpoint: process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.replace(/\/$/, "") || null,
  mongodbUri: requireEnv("MONGODB_URI"),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS ?? "10"),
  redisUrl: requireEnv("REDIS_URL"),
  qdrantUrl: requireEnv("QDRANT_URL"),
  modelCacheDir: process.env.MODEL_CACHE_DIR || undefined,
  embedWorkerConcurrency: Number(process.env.EMBED_WORKER_CONCURRENCY ?? "1"),
  computeBackend,
  modal:
    computeBackend === "modal"
      ? {
          tokenId: requireEnv("MODAL_TOKEN_ID"),
          tokenSecret: requireEnv("MODAL_TOKEN_SECRET"),
          appName: process.env.MODAL_APP_NAME || "cloudvault",
        }
      : null,
  ai: {
    groq: process.env.GROQ_API_KEY
      ? { apiKey: process.env.GROQ_API_KEY, model: process.env.GROQ_MODEL || "qwen/qwen3.8-27b" }
      : null,
    openrouter: process.env.OPENROUTER_API_KEY
      ? { apiKey: process.env.OPENROUTER_API_KEY, model: process.env.OPENROUTER_MODEL || "qwen/qwen3.8-27b" }
      : null,
    images:
      process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_AI_API_TOKEN
        ? {
            accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
            apiToken: process.env.CLOUDFLARE_AI_API_TOKEN,
            model: process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-2-klein-4b",
          }
        : null,
    speech: {
      groq: process.env.GROQ_API_KEY
        ? { apiKey: process.env.GROQ_API_KEY, model: process.env.GROQ_SPEECH_MODEL || "whisper-large-v3-turbo" }
        : null,
      cloudflare:
        process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_AI_API_TOKEN
          ? {
              accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
              apiToken: process.env.CLOUDFLARE_AI_API_TOKEN,
              model: process.env.CLOUDFLARE_SPEECH_MODEL || "@cf/openai/whisper-large-v3-turbo",
            }
          : null,
    },
  },
  frontendBaseUrl: requireEnv("FRONTEND_BASE_URL"),
  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? requireEnv("FRONTEND_BASE_URL"))
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  baseUrl: requireEnv("BASE_URL"),
  google: {
    clientId: requireEnv("GOOGLE_CLIENT_ID"),
    clientSecret: requireEnv("GOOGLE_CLIENT_SECRET"),
  },
  zipPlanSecret: requireEnv("ZIP_PLAN_SECRET"),
  webhookBaseUrl: process.env.WEBHOOK_BASE_URL || requireEnv("BASE_URL"),
  r2AccessKeyId: requireEnv("CLOUDFLARE_R2_ACCESS_KEY_ID"),
  r2SecretAccessKey: requireEnv("CLOUDFLARE_R2_SECRET_ACCESS_KEY"),
  r2Endpoint: requireEnv("CLOUDFLARE_R2_ENDPOINT"),
  r2BucketName: requireEnv("CLOUDFLARE_R2_BUCKET_NAME"),
  stripeSecretKey: requireEnv("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: requireEnv("STRIPE_WEBHOOK_SECRET"),
  resendApiKey: requireEnv("RESEND_API_KEY"),
  resendFromEmail: process.env.RESEND_FROM_EMAIL ?? "CloudVault <onboarding@resend.dev>",
  rbi: {
    workerImage: process.env.RBI_WORKER_IMAGE ?? "cloudvault/rbi-worker:latest",
    workerSecret: requireEnv("RBI_WORKER_SECRET"),
    workerReachHost: process.env.RBI_WORKER_REACH_HOST ?? "127.0.0.1",
    publishHost: process.env.RBI_PUBLISH_HOST ?? "127.0.0.1",
    announcedIp: process.env.MEDIASOUP_ANNOUNCED_IP ?? "127.0.0.1",
    publicInputUrl: process.env.RBI_PUBLIC_INPUT_URL || undefined,
    browserChannel: process.env.RBI_BROWSER_CHANNEL ?? "chrome",
    maxRestoredTabs: Number(process.env.RBI_MAX_RESTORED_TABS ?? "8"),
    maxImportBytes: Number(process.env.RBI_MAX_IMPORT_BYTES ?? String(512 * 1024 * 1024)),
    maxContainers: Number(process.env.RBI_MAX_CONTAINERS ?? "4"),
    idleTimeoutMs: Number(process.env.RBI_IDLE_TIMEOUT_MS ?? String(5 * 60 * 1000)),
    signalPortMin: Number(process.env.RBI_SIGNAL_PORT_MIN ?? "4200"),
    mediaPortMin: Number(process.env.RBI_MEDIA_PORT_MIN ?? "40000"),
    mediaPortsPerContainer: Number(process.env.RBI_MEDIA_PORTS_PER_CONTAINER ?? "10"),
  },
  sessionCookieDomain: process.env.SESSION_COOKIE_DOMAIN || undefined,
  mediaCdn: {
    url: requireEnv("MEDIA_CDN_URL").replace(/\/$/, ""),
    workerSecret: requireEnv("CDN_SECRET"),
  },
} as const;
