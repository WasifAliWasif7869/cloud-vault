# syntax=docker/dockerfile:1

ARG PLAYWRIGHT_VERSION=1.62.1
FROM mcr.microsoft.com/playwright:v${PLAYWRIGHT_VERSION}-noble
ARG PLAYWRIGHT_VERSION

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg pulseaudio pulseaudio-utils x11-utils xvfb \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/rbi
RUN npm install --omit=dev playwright@${PLAYWRIGHT_VERSION} && npm cache clean --force

COPY browser-server.js entrypoint.sh ./
RUN chmod +x entrypoint.sh \
    && mkdir -p /tmp/rbi-runtime /tmp/.X11-unix \
    && chmod 1777 /tmp/.X11-unix \
    && chown -R pwuser:pwuser /opt/rbi /tmp/rbi-runtime \
    && chmod 700 /tmp/rbi-runtime

ENV DISPLAY=:99 \
    XDG_RUNTIME_DIR=/tmp/rbi-runtime \
    RBI_SCREEN=1280x720 \
    RBI_FRAMERATE=60 \
    RBI_BROWSER_HOST=0.0.0.0 \
    RBI_BROWSER_PORT=5400 \
    RBI_BROWSER_WS_PATH=/rbi \
    RBI_RTP_HOST=host.docker.internal \
    RBI_VIDEO_RTP_PORT=5000 \
    RBI_AUDIO_RTP_PORT=5002 \
    RBI_VIDEO_BITRATE=2M \
    RBI_CPU_USED=6 \
    RBI_AUDIO_BITRATE=128k \
    RBI_AUDIO_SINK=rbi \
    RBI_AUDIO_ENABLED=1

USER pwuser
EXPOSE 5400
ENTRYPOINT ["/opt/rbi/entrypoint.sh"]
