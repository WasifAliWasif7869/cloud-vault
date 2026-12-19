const num = (value: string | undefined, fallback: number) => (value === undefined ? fallback : Number(value));

export const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

const COMPUTE_BACKENDS = ["local", "modal"] as const;
export type ComputeBackend = (typeof COMPUTE_BACKENDS)[number];

const parseComputeBackend = (value: string): ComputeBackend => {
  const backend = COMPUTE_BACKENDS.find((candidate) => candidate === value);
  if (!backend) throw new Error(`COMPUTE_BACKEND must be one of ${COMPUTE_BACKENDS.join(", ")}, got "${value}"`);
  return backend;
};

const computeBackend = parseComputeBackend(process.env.COMPUTE_BACKEND ?? "local");

export const config = {
  completedJobsRetention: { count: 100, age: 24 * 60 * 60 },
  failedJobsRetention: { count: 500, age: 7 * 24 * 60 * 60 },
  concurrency: num(process.env.MEDIA_WORKER_CONCURRENCY, 2),
  videoEncoder: process.env.MEDIA_VIDEO_ENCODER ?? "auto",
  serviceName: process.env.OTEL_SERVICE_NAME || "media-worker",
  logLevel: process.env.LOG_LEVEL || "info",
  logPretty: process.env.NODE_ENV !== "production" && process.stdout.isTTY,
  otlpEndpoint: process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.replace(/\/$/, "") || null,
  metricsPort: num(process.env.MEDIA_METRICS_PORT, 9466),
  r2AccessKeyId: requireEnv("CLOUDFLARE_R2_ACCESS_KEY_ID"),
  r2SecretAccessKey: requireEnv("CLOUDFLARE_R2_SECRET_ACCESS_KEY"),
  r2Endpoint: requireEnv("CLOUDFLARE_R2_ENDPOINT"),
  r2BucketName: requireEnv("CLOUDFLARE_R2_BUCKET_NAME"),
  computeBackend,
  modal:
    computeBackend === "modal"
      ? {
          tokenId: requireEnv("MODAL_TOKEN_ID"),
          tokenSecret: requireEnv("MODAL_TOKEN_SECRET"),
          appName: process.env.MODAL_APP_NAME || "cloudvault",
        }
      : null,
};
