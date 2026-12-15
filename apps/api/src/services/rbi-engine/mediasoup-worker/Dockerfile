# syntax=docker/dockerfile:1

ARG PLAYWRIGHT_VERSION=1.62.1
FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
       ffmpeg pulseaudio pulseaudio-utils x11-utils xvfb \
       python3 python3-pip python3-xlib xclip build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/rbi
COPY src/services/rbi-engine/mediasoup-worker/package.json \
     src/services/rbi-engine/mediasoup-worker/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Branded Google Chrome: Google refuses sign-in on the bundled Chromium build.
# Google ships no Linux arm64 build, so there the worker logs a warning and
# falls back to bundled Chromium — see the channel handling in browser.ts.
ARG TARGETARCH
RUN if [ "$TARGETARCH" = "amd64" ]; then npx playwright install --with-deps chrome; fi \
    && rm -rf /var/lib/apt/lists/*

COPY src/services/rbi-engine/mediasoup-worker/server.ts ./
COPY src/services/rbi-engine/mediasoup-worker/src ./src
COPY src/services/rbi-engine/mediasoup-worker/entrypoint.sh ./
COPY src/services/rbi-engine/mediasoup-worker/chrome-policy.json /tmp/chrome-policy.json
RUN mkdir -p /etc/opt/chrome/policies/managed /etc/chromium/policies/managed \
    && cp /tmp/chrome-policy.json /etc/opt/chrome/policies/managed/cloudvault.json \
    && mv /tmp/chrome-policy.json /etc/chromium/policies/managed/cloudvault.json

# Strip CR: a Windows checkout (core.autocrlf) turns the shebang into
# "bash\r", which the kernel cannot resolve, and the container exits 127.
RUN sed -i 's/\r$//' entrypoint.sh \
    && chmod +x entrypoint.sh \
    && mkdir -p /tmp/rbi-runtime /tmp/.X11-unix /profile \
    && chmod 1777 /tmp/.X11-unix \
    && chown -R pwuser:pwuser /opt/rbi /tmp/rbi-runtime /profile \
    && chmod 700 /tmp/rbi-runtime /profile

ENV XDG_RUNTIME_DIR=/tmp/rbi-runtime \
    RBI_PROFILE_ROOT=/profile \
    RBI_BROWSER_CHANNEL=chrome \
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
    MEDIASOUP_CLIENT_MIN_PORT=40000 \
    MEDIASOUP_CLIENT_MAX_PORT=40049 \
    MEDIASOUP_MIN_PORT=41000 \
    MEDIASOUP_MAX_PORT=41999

USER pwuser
EXPOSE 4200
ENTRYPOINT ["/opt/rbi/entrypoint.sh"]
