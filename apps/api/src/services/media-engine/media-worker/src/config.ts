const num = (value: string | undefined, fallback: number) => (value === undefined ? fallback : Number(value));

const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

export const config = {
  redisUrl: requireEnv("REDIS_URL"),
  concurrency: num(process.env.MEDIA_WORKER_CONCURRENCY, 2),
  videoEncoder: process.env.MEDIA_VIDEO_ENCODER ?? "auto",
  gotenbergUrl: process.env.GOTENBERG_URL ?? "http://gotenberg:3000",
  documentConversionTimeoutMs: num(process.env.DOCUMENT_CONVERSION_TIMEOUT_MS, 5 * 60 * 1000),
  r2AccessKeyId: requireEnv("CLOUDFLARE_R2_ACCESS_KEY_ID"),
  r2SecretAccessKey: requireEnv("CLOUDFLARE_R2_SECRET_ACCESS_KEY"),
  r2Endpoint: requireEnv("CLOUDFLARE_R2_ENDPOINT"),
  r2BucketName: requireEnv("CLOUDFLARE_R2_BUCKET_NAME"),
};
