# syntax=docker/dockerfile:1

ARG PLAYWRIGHT_VERSION=1.62.1
FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       ffmpeg pulseaudio pulseaudio-utils x11-utils xvfb \
       python3 python3-pip build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/rbi
COPY src/services/rbi-engine/mediasoup-worker/package.json \
     src/services/rbi-engine/mediasoup-worker/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src/services/rbi-engine/mediasoup-worker/server.ts ./
COPY src/services/rbi-engine/mediasoup-worker/src ./src
COPY src/services/rbi-engine/mediasoup-worker/entrypoint.sh ./

RUN chmod +x entrypoint.sh \
    && mkdir -p /tmp/rbi-runtime /tmp/.X11-unix \
    && chmod 1777 /tmp/.X11-unix \
    && chown -R pwuser:pwuser /opt/rbi /tmp/rbi-runtime \
    && chmod 700 /tmp/rbi-runtime

ENV XDG_RUNTIME_DIR=/tmp/rbi-runtime \
    PORT=4200 \
    RBI_WIDTH=1920 \
    RBI_HEIGHT=1080 \
    RBI_FRAMERATE=60 \
    RBI_VIDEO_BITRATE=6M \
    RBI_AUDIO_BITRATE=128k \
    RBI_AUDIO_ENABLED=1 \
    RBI_MAX_SESSIONS=4 \
    RBI_BASE_DISPLAY=100 \
    RBI_SESSION_IDLE_MS=300000 \
    MEDIASOUP_ANNOUNCED_IP=127.0.0.1 \
    # Client-facing ports are published by compose; FFmpeg ingest stays internal.
    MEDIASOUP_CLIENT_MIN_PORT=40000 \
    MEDIASOUP_CLIENT_MAX_PORT=40049 \
    MEDIASOUP_MIN_PORT=41000 \
    MEDIASOUP_MAX_PORT=41999

USER pwuser
EXPOSE 4200
ENTRYPOINT ["/opt/rbi/entrypoint.sh"]
