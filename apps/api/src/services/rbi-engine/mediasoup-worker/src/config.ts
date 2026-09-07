const num = (value: string | undefined, fallback: number) => (value === undefined ? fallback : Number(value));

export const config = {
  port: num(process.env.PORT, 4200),

  /** Shared with the backend. The worker refuses to start without it. */
  secret: process.env.RBI_WORKER_SECRET,
  allowedOrigins: (process.env.RBI_ALLOWED_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  session: {
    max: num(process.env.RBI_MAX_SESSIONS, 4),
    /** A session with no client attached is reaped after this long. */
    idleMs: num(process.env.RBI_SESSION_IDLE_MS, 5 * 60 * 1000),
    startUrl: process.env.RBI_START_URL ?? "https://www.google.com",
  },

  screen: {
    width: num(process.env.RBI_WIDTH, 1920),
    height: num(process.env.RBI_HEIGHT, 1080),
    framerate: num(process.env.RBI_FRAMERATE, 60),
    /** First X display number; each session gets its own. */
    baseDisplay: num(process.env.RBI_BASE_DISPLAY, 100),
  },

  media: {
    videoBitrate: process.env.RBI_VIDEO_BITRATE ?? "6M",
    audioBitrate: process.env.RBI_AUDIO_BITRATE ?? "128k",
    audioEnabled: (process.env.RBI_AUDIO_ENABLED ?? "1") !== "0",
    videoPayloadType: 96,
    audioPayloadType: 97,
    videoSsrc: 111111,
    audioSsrc: 222222,
  },

  rtc: {
    announcedIp: process.env.MEDIASOUP_ANNOUNCED_IP ?? "127.0.0.1",
    /**
     * Client-facing ports are assigned explicitly from this pool so the compose
     * file can publish exactly this range. FFmpeg's PlainTransports allocate
     * from the worker's own range, which stays inside the container.
     */
    clientPortMin: num(process.env.MEDIASOUP_CLIENT_MIN_PORT, 40000),
    clientPortMax: num(process.env.MEDIASOUP_CLIENT_MAX_PORT, 40049),
    workerPortMin: num(process.env.MEDIASOUP_MIN_PORT, 41000),
    workerPortMax: num(process.env.MEDIASOUP_MAX_PORT, 41999),
  },
};
