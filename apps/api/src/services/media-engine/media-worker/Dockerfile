# syntax=docker/dockerfile:1

FROM node:24-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg poppler-utils \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/media
COPY src/services/media-engine/media-worker/package.json \
     src/services/media-engine/media-worker/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src/services/media-engine/media-worker/server.ts ./
COPY src/services/media-engine/media-worker/src ./src

ENV NODE_ENV=production \
    MEDIA_WORKER_CONCURRENCY=2

USER node
CMD ["node", "/opt/media/server.ts"]
