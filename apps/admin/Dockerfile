# syntax=docker/dockerfile:1

FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm" \
    PATH="/pnpm:$PATH" \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /repo
FROM base AS build
ARG NEXT_PUBLIC_BASE_BACKEND_URL
ARG NEXT_PUBLIC_WEB_APP_URL
ARG NEXT_PUBLIC_FARO_URL
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/admin/package.json apps/admin/
COPY packages/settings/package.json packages/settings/
COPY packages/ui/package.json packages/ui/
RUN sed -i '/^allowBuilds:/,/^$/d' pnpm-workspace.yaml \
    && pnpm install --frozen-lockfile --filter "admin..."
COPY packages packages
COPY apps/admin apps/admin
RUN pnpm --filter "admin..." run build \
    && rm -rf apps/admin/.next/cache \
    && pnpm deploy --legacy --filter=admin --prod /prod/admin

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3001
COPY --from=build --chown=node:node /prod/admin/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/apps/admin/.next ./.next
COPY --from=build --chown=node:node /repo/apps/admin/package.json /repo/apps/admin/next.config.ts ./
USER node
EXPOSE 3001
CMD ["node_modules/.bin/next", "start"]
