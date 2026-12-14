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

export const config = {
  port: process.env.PORT ?? "4000",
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
    // One worker container is launched per user on demand. These settings
    // drive that lifecycle; there is no long-running shared worker any more.
    //
    // The image dockerode launches for each user's isolated browser.
    workerImage: process.env.RBI_WORKER_IMAGE ?? "cloudvault/rbi-worker:latest",
    // Shared with every worker: without it the worker rejects every call.
    workerSecret: requireEnv("RBI_WORKER_SECRET"),
    // How this backend reaches a worker's published signalling port. 127.0.0.1
    // when the backend runs on the host; host.docker.internal from a container.
    workerReachHost: process.env.RBI_WORKER_REACH_HOST ?? "127.0.0.1",
    // Host interface the per-user containers publish their ports on. 127.0.0.1
    // keeps them host-local (dev); 0.0.0.0 is needed when the backend reaches
    // them over host.docker.internal from inside compose.
    publishHost: process.env.RBI_PUBLISH_HOST ?? "127.0.0.1",
    // Address handed to the browser in ICE candidates and the input WS URL: it
    // must be reachable from the user's browser, not from this backend.
    announcedIp: process.env.MEDIASOUP_ANNOUNCED_IP ?? "127.0.0.1",
    // Playwright channel the worker launches. Branded Chrome ("chrome") is what
    // Google accepts sign-in from; set empty to fall back to bundled Chromium.
    browserChannel: process.env.RBI_BROWSER_CHANNEL ?? "chrome",
    // Tabs reopened from the user's previous session; 0 turns tab restore off.
    maxRestoredTabs: Number(process.env.RBI_MAX_RESTORED_TABS ?? "8"),
    // Largest single CloudVault file that can be copied into the browser's Home.
    maxImportBytes: Number(process.env.RBI_MAX_IMPORT_BYTES ?? String(512 * 1024 * 1024)),
    // Concurrency cap: new sessions past this get a 503. ~1.5 cores each at 1080p60.
    maxContainers: Number(process.env.RBI_MAX_CONTAINERS ?? "4"),
    // A container with no connected client for this long is torn down.
    idleTimeoutMs: Number(process.env.RBI_IDLE_TIMEOUT_MS ?? String(5 * 60 * 1000)),
    // Host port pools. Each container takes one slot: a single signalling port
    // and a contiguous slice of media ports, both published on the host.
    signalPortMin: Number(process.env.RBI_SIGNAL_PORT_MIN ?? "4200"),
    mediaPortMin: Number(process.env.RBI_MEDIA_PORT_MIN ?? "40000"),
    mediaPortsPerContainer: Number(process.env.RBI_MEDIA_PORTS_PER_CONTAINER ?? "10"),
  },
  // Set in production (e.g. ".yourdomain.com") so the media Worker on a sibling
  // subdomain receives the session cookie. Leave unset on localhost.
  sessionCookieDomain: process.env.SESSION_COOKIE_DOMAIN || undefined,
  mediaCdn: {
    url: requireEnv("MEDIA_CDN_URL").replace(/\/$/, ""),
    workerSecret: requireEnv("CDN_SECRET"),
  },
} as const;
