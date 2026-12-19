# syntax=docker/dockerfile:1

FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm" \
    PATH="/pnpm:$PATH" \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /repo
FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/settings/package.json packages/settings/
RUN sed -i '/^allowBuilds:/,/^$/d' pnpm-workspace.yaml \
    && pnpm install --frozen-lockfile --filter "api..."
COPY packages/settings packages/settings
COPY apps/api apps/api
RUN pnpm --filter "api..." run build \
    && pnpm deploy --legacy --filter=api --prod /prod/api

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=4000 \
    MODEL_CACHE_DIR=/app/.models
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg poppler-utils tesseract-ocr tesseract-ocr-eng tesseract-ocr-urd \
    && rm -rf /var/lib/apt/lists/* \
    && mkdir -p /app/.models \
    && chown node:node /app/.models
COPY --from=build --chown=node:node /prod/api/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/apps/api/dist ./dist
COPY --from=build --chown=node:node /repo/apps/api/package.json ./
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4000)+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "--import", "./dist/instrumentation.js", "dist/index.js"]
