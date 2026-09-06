const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

export const config = {
  port: process.env.PORT ?? "4000",
  mongodbUri: requireEnv("MONGODB_URI"),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS ?? "10"),
  redisUrl: requireEnv("REDIS_URL"),
  frontendBaseUrl: requireEnv("FRONTEND_BASE_URL"),
  baseUrl: requireEnv("BASE_URL"),
  google: {
    clientId: requireEnv("GOOGLE_CLIENT_ID"),
    clientSecret: requireEnv("GOOGLE_CLIENT_SECRET"),
  },
  cookieParserSecret: requireEnv("COOKIE_PARSER_SECRET"),
  jwtSecret: requireEnv("JWT_SECRET"),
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
    browserWsEndpoint: process.env.RBI_BROWSER_WS_ENDPOINT ?? "ws://127.0.0.1:5400/rbi",
  },
} as const;
