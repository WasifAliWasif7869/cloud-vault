# syntax=docker/dockerfile:1

FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm" \
    PATH="/pnpm:$PATH" \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /repo
FROM base AS build
ARG NEXT_PUBLIC_BASE_BACKEND_URL
ARG NEXT_PUBLIC_ADMIN_APP_URL
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_FARO_URL
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY packages/settings/package.json packages/settings/
COPY packages/ui/package.json packages/ui/
RUN sed -i '/^allowBuilds:/,/^$/d' pnpm-workspace.yaml \
    && pnpm install --frozen-lockfile --filter "web..."
COPY packages packages
COPY apps/web apps/web
RUN pnpm --filter "web..." run build \
    && rm -rf apps/web/.next/cache \
    && pnpm deploy --legacy --filter=web --prod /prod/web

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000
COPY --from=build --chown=node:node /prod/web/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/apps/web/.next ./.next
COPY --from=build --chown=node:node /repo/apps/web/public ./public
COPY --from=build --chown=node:node /repo/apps/web/package.json /repo/apps/web/next.config.ts ./
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start"]
