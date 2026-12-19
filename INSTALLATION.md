# CloudVault — Installation

There are two ways to run CloudVault:

| Mode | What runs in Docker | What runs on your machine | Best for |
|---|---|---|---|
| **[A. Local development](#a-local-development)** | MongoDB, Redis, Qdrant (+ remote-browser image) | API, workers, web, admin with hot reload | Day-to-day development |
| **[B. Docker](#b-docker)** | Datastores + API + embed-worker + media-worker | web and admin (Next.js) | Running the full backend like production |

How the pieces fit together is described in [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 1. Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| Node.js | 22+ (the Docker images use 24) | everything |
| pnpm | 10.33 (`corepack enable`) | monorepo |
| Docker + Compose v2 | recent | datastores, workers, remote browser |
| OpenSSL | any | generating secrets |
| ffmpeg, poppler (`pdftotext`), tesseract (`eng` + `urd`) | any | **Local mode only** — embedding and media work outside Docker |
| Stripe CLI | optional | forwarding billing webhooks locally |
| uv | optional | deploying the Modal GPU app |
| NVIDIA Container Toolkit | optional | GPU video encoding in Docker |

macOS:

```sh
brew install node pnpm ffmpeg poppler tesseract tesseract-lang
corepack enable
```

Ubuntu/Debian:

```sh
sudo apt install ffmpeg poppler-utils tesseract-ocr tesseract-ocr-eng tesseract-ocr-urd
corepack enable
```

---

## 2. Third-party accounts

Not every key is needed to boot. This table shows what each one unlocks.

| Service | Env vars | Required? | Unlocks |
|---|---|---|---|
| **Cloudflare R2** | `CLOUDFLARE_R2_*` | **Yes** | All file storage |
| **Resend** | `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | **Yes** | Sign-up OTP, admin step-up codes, notifications |
| **Stripe** | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, web `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | **Yes** | Paid plans |
| **Google Cloud OAuth** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | **Yes** | Google sign-in and Google Drive sync |
| **Groq** and/or **OpenRouter** | `GROQ_API_KEY`, `OPENROUTER_API_KEY` | At least one | AI chat (Groq also powers dictation) |
| **Cloudflare Workers AI** | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_AI_API_TOKEN` | Optional | Chat image generation, dictation fallback |
| **Modal** | `MODAL_TOKEN_ID`, `MODAL_TOKEN_SECRET` | Optional | GPU transcoding, embeddings and video analysis |

The API refuses to start if a required variable is missing and names the missing one.

**Google OAuth redirect URIs** to register in the Google Cloud console:

- `http://localhost:4000/api/v1/auth/google/callback` (sign-in)
- `http://localhost:4000/api/v1/integrations/google-drive/callback` (Drive connector)

---

## 3. Common setup (both modes)

### 3.1 Clone and install

```sh
git clone <repo-url> cloud-vault
cd cloud-vault
pnpm install
```

### 3.2 Backend environment — `apps/api/.env`

```sh
cp apps/api/.env.example apps/api/.env

# generate the shared secrets
echo "RBI_WORKER_SECRET=$(openssl rand -base64 32)" >> apps/api/.env
echo "CDN_SECRET=$(openssl rand -base64 32)"        >> apps/api/.env
echo "ZIP_PLAN_SECRET=$(openssl rand -base64 32)"   >> apps/api/.env
```

Then remove the empty `RBI_WORKER_SECRET=`, `CDN_SECRET=` and `ZIP_PLAN_SECRET=change-me` lines from the copied template. Fill in the provider keys from [§2](#2-third-party-accounts). The template comments say where each value comes from.

The datastore URLs in `.env.example` already point to the Docker ports:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27018/CloudVault?replicaSet=rs0&directConnection=true
REDIS_URL=redis://127.0.0.1:6380
QDRANT_URL=http://127.0.0.1:6334
```

### 3.3 Frontend environment

`apps/web/.env`

```dotenv
NEXT_PUBLIC_BASE_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_ADMIN_APP_URL=http://localhost:3001
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
# Optional: browser telemetry, see B.6
# NEXT_PUBLIC_FARO_URL=http://localhost:12347/collect
```

`apps/admin/.env`

```dotenv
NEXT_PUBLIC_BASE_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_WEB_APP_URL=http://localhost:3000
# Optional: browser telemetry, see B.6
# NEXT_PUBLIC_FARO_URL=http://localhost:12347/collect
```

### 3.4 Media CDN worker (Cloudflare Worker)

Thumbnails, originals and video streams are served by a Cloudflare Worker that reads R2. It is needed in both modes.

```sh
cd apps/api/src/services/cdn-worker
npm install
echo "CDN_SECRET=<same value as in apps/api/.env>" > .dev.vars
npx wrangler login            # once; the worker reads the real R2 bucket
npm run dev                   # http://localhost:8797
```

Keep `MEDIA_CDN_URL=http://localhost:8797` in `apps/api/.env`. If your bucket is not named `cloud-vault`, change `bucket_name` in `wrangler.jsonc`.

### 3.5 Remote browser image (optional, for the Browser app)

The API starts one container per user from this image. The image has to be built once; it is never started by `docker compose up`.

```sh
cd apps/api
docker compose build rbi-worker
```

---

## A. Local development

Datastores run in Docker; everything else runs on your machine with hot reload.

```mermaid
flowchart LR
    subgraph Docker
        mongo[("mongo :27018")]
        redis[("redis :6380")]
        qdrant[("qdrant :6333/6334")]
        rbi["rbi-worker ×N<br/>(spawned on demand)"]
    end
    subgraph Host["Your machine"]
        web["web :3000"]
        admin["admin :3001"]
        api["api :4000"]
        embed["embed-worker"]
        media["media-worker"]
        cdn["cdn-worker :8797"]
    end
    web & admin --> api
    api & embed --> mongo & redis & qdrant
    media --> redis
    api --> rbi
    cdn --> api
```

### A.1 Start the datastores

```sh
cd apps/api
docker compose up -d mongo redis qdrant
docker compose ps          # wait until all three are "healthy"
```

On its first start, Mongo initialises the `rs0` replica set, which takes a few seconds.

### A.2 Start the apps

Use one terminal per process:

```sh
# 1 — web, admin, api and the shared settings package (via turbo)
pnpm dev

# 2 — embedding worker (semantic search / AI file reading)
pnpm --filter api dev:embed

# 3 — media worker (thumbnails, HLS video)
npm --prefix apps/api/src/services/media-worker install   # once: it needs sharp
pnpm --filter api dev:media

# 4 — CDN worker (see §3.4)
cd apps/api/src/services/cdn-worker && npm run dev
```

| URL | What |
|---|---|
| http://localhost:3000 | CloudVault desktop |
| http://localhost:3001 | Admin portal |
| http://localhost:4000 | API (`GET /` returns `OK`) |
| http://localhost:8797 | Media CDN worker |

To run a single app, use `pnpm --filter web dev`, `pnpm --filter admin dev` or `pnpm --filter api dev`.

### A.3 Stripe webhooks (optional)

```sh
stripe listen --forward-to localhost:4000/api/v1/webhooks/stripe
```

Copy the printed `whsec_…` into `STRIPE_WEBHOOK_SECRET` and restart the API.

---

## B. Docker

The whole backend runs from `apps/api/docker-compose.yml`. The frontends run from the repo root.

```mermaid
flowchart LR
    subgraph Compose["docker compose (apps/api)"]
        backend["backend :4000"]
        embed["embed-worker"]
        media["media-worker"]
        mongo[("mongo")]
        redis[("redis")]
        qdrant[("qdrant")]
    end
    rbi["rbi-worker ×N<br/>(siblings via docker.sock)"]
    web["web :3000"] --> backend
    admin["admin :3001"] --> backend
    backend --> rbi
    backend & embed --> mongo & redis & qdrant
    media --> redis
```

### B.1 Start the backend

Complete [§3](#3-common-setup-both-modes) first, then:

```sh
cd apps/api
docker compose build rbi-worker     # once, for the Browser app
docker compose up -d --build
docker compose ps
```

This starts `mongo`, `redis`, `qdrant`, `backend`, `embed-worker` and `media-worker`. Compose overrides the datastore URLs so the containers talk to each other by service name, so the same `.env` works in both modes.

| Volume | Holds |
|---|---|
| `mongo-data`, `redis-data`, `qdrant-data` | Datastores |
| `model-cache` | Downloaded AI models (shared by backend and embed-worker) |
| `cloudvault-rbi-profile-<userId>` | Each user's remote-browser profile (created on demand) |

### B.2 Start the frontends

For development, from the repo root:

```sh
pnpm --filter web dev
pnpm --filter admin dev
```

For production builds:

```sh
pnpm --filter web... --filter admin... build
pnpm --filter web start          # :3000
pnpm --filter admin start        # :3001
```

Or run both in Docker, next to the backend:

```sh
cd apps/api
docker compose --profile frontend up -d --build   # web :3000, admin :3001
```

The images take their URLs from `apps/api/.env`: `BASE_URL` for the API, `FRONTEND_BASE_URL` for the web app, plus the optional `ADMIN_APP_URL`, `STRIPE_PUBLISHABLE_KEY` and `FARO_URL`. They are baked in at build time, so add `--build` after changing them. Running them in compose also gets their server logs collected (see B.6).

Run the CDN worker as in [§3.4](#34-media-cdn-worker-cloudflare-worker).

### B.3 GPU video encoding (optional)

On a host with an NVIDIA GPU and the NVIDIA Container Toolkit, set this in `apps/api/.env`:

```dotenv
IS_GPU_MACHINE=true
```

and run `docker compose up -d` again. The media worker then uses NVENC, and falls back to the CPU if a GPU encode fails. Leave the value `false` on any machine without a GPU: Docker won't start the service otherwise.

### B.4 Scale media processing

```sh
docker compose up -d --scale media-worker=3
```

### B.5 Useful commands

```sh
docker compose logs -f backend embed-worker media-worker
docker compose restart backend
docker compose down               # stop (data kept)
docker compose down -v            # stop and DELETE all data volumes
docker ps --filter label=cloudvault.rbi   # running remote-browser containers
```

### B.6 Observability (optional)

Set a Grafana admin password in `apps/api/.env` first (Grafana won't start without one), then start the stack:

```sh
echo "GRAFANA_ADMIN_PASSWORD=$(openssl rand -base64 24)" >> .env
docker compose --profile monitoring up -d
```

| URL | What |
|---|---|
| http://localhost:3002 | Grafana (user `GRAFANA_ADMIN_USER`, default `admin`, with `GRAFANA_ADMIN_PASSWORD`). Dashboards: **CloudVault overview**, **CloudVault databases**, **CloudVault frontend** |
| http://localhost:9091 | Prometheus |

What is collected:

| Signal | Source | Stored in |
|---|---|---|
| Metrics | backend, embed worker and media worker (`METRICS_PORT` 9464, `EMBED_METRICS_PORT` 9465, `MEDIA_METRICS_PORT` 9466; every scaled media worker is found by DNS), MongoDB and Redis exporters, Qdrant's own `/metrics` | Prometheus (`PROMETHEUS_RETENTION`, 15 days) |
| Logs | stdout/stderr of every container, read by Alloy, including the Next.js servers when they run with `--profile frontend`. The backend, embed worker and media worker log JSON (pino) with a `level` label and the request's `trace_id` | Loki (7 days) |
| Traces | backend, embed worker and media worker over OTLP (HTTP, Express, MongoDB, Mongoose, Redis, BullMQ, gRPC, R2/S3, outgoing HTTP). A media job's spans join the trace of the request that queued it | Tempo (7 days) |
| Browser | Grafana Faro in web and admin: errors, console logs, Web Vitals, sessions, and `fetch`/XHR traces that continue into the backend | Loki + Tempo |

Grafana links them: a log line's `trace_id` opens the trace, and a trace opens its logs.

Before traces are stored, query strings are removed from URLs and Redis commands are cut to the command name, because BullMQ job data (email addresses, OTP codes) would otherwise land in Tempo. The apps redact this themselves, and Alloy redacts it again for every source, browsers included. Browser data is only accepted for the `web` and `admin` app names, at most 1 MiB per request and 50 requests per second. Tempo also turns spans into request-rate and latency metrics and a service graph.

To turn on browser telemetry, set `NEXT_PUBLIC_FARO_URL=http://localhost:12347/collect` in `apps/web/.env` and `apps/admin/.env` (or `FARO_URL` in `apps/api/.env` for the Docker frontends), and rebuild. Browsers send it to Alloy, which only accepts the origins in `FARO_ALLOWED_ORIGINS`. In production, put the collector behind your reverse proxy and set `FARO_PUBLISH_HOST=0.0.0.0` if the proxy runs on another host.

When the backend runs on the host (`pnpm dev`) instead of in compose, set `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318` in `apps/api/.env` to send its traces to the stack. Its logs then only go to the terminal, and Prometheus can't reach its metrics port.

---

## 4. Optional: Modal GPU offload

Video transcoding and AI inference can run on rented GPUs instead of the local machine. Video analysis is only available this way.

```sh
uvx --from modal modal setup                 # log in once
uvx --from modal modal secret create cloudvault-r2 \
  CLOUDFLARE_R2_ACCESS_KEY_ID=... CLOUDFLARE_R2_SECRET_ACCESS_KEY=... \
  CLOUDFLARE_R2_ENDPOINT=... CLOUDFLARE_R2_BUCKET_NAME=...
pnpm --filter api modal:deploy               # redeploy after changing app.py or media-worker code
```

Then set these in `apps/api/.env` and restart the workers:

```dotenv
COMPUTE_BACKEND=modal
MODAL_TOKEN_ID=ak-...
MODAL_TOKEN_SECRET=as-...
MODAL_APP_NAME=cloudvault
EMBED_WORKER_CONCURRENCY=10
MEDIA_WORKER_CONCURRENCY=10
```

The first few cold starts after each deploy are slow, because Modal builds memory snapshots during them.

---

## 5. First run

1. Open http://localhost:3000 and sign up. The verification code arrives through Resend.
2. Make yourself an admin:
   ```sh
   pnpm --filter api admin:grant you@example.com
   ```
   With the API running in Docker, run it inside the container instead: `docker compose exec backend node dist/scripts/set-admin-role.js you@example.com`.
3. Open http://localhost:3001. The portal emails you a 6-digit step-up code.
4. In **Settings** you can turn features on or off (AI chat, smart search, browser, Drive, …), edit plans and Stripe price IDs, and toggle maintenance mode.

---

## 6. Verifying a change

```sh
pnpm typecheck                          # all workspaces
pnpm lint
pnpm --filter api typecheck:services    # rbi-worker, media-worker, cdn-worker
pnpm --filter api email                 # React Email preview (port 3001 — stop admin first)
```

---

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| `Missing required environment variable: X` | Compare `apps/api/.env` with `.env.example` |
| Every request 500s on Mongo | Replica set still initialising, or `MONGODB_URI` is missing `replicaSet=rs0` |
| `EADDRINUSE :4000` | A compose `backend` is running alongside `pnpm dev`: `docker compose stop backend` |
| Port 3001 already in use | Admin and the email preview both use 3001; run one at a time |
| Signed in but immediately bounced to sign-in | `NEXT_PUBLIC_BASE_BACKEND_URL` / `FRONTEND_BASE_URL` / `ALLOWED_ORIGINS` don't match the URLs you're using |
| Thumbnails or videos don't load | The CDN worker isn't running, or `CDN_SECRET` differs between `.env` and `.dev.vars` |
| Files stuck "processing" | Is the media-worker / embed-worker running? Check the admin **Queues** page |
| Browser app returns 503 | `RBI_MAX_CONTAINERS` reached, or the `cloudvault/rbi-worker` image isn't built |
| Browser connects but shows no video | `MEDIASOUP_ANNOUNCED_IP` must be reachable from your browser (`127.0.0.1` locally, the public IP on a server) and UDP/TCP 40000+ must be open |
| Media worker won't start in Docker | `IS_GPU_MACHINE=true` on a host without an NVIDIA GPU |
| Search finds nothing locally | ffmpeg / pdftotext / tesseract missing from `PATH` (Local mode), or the embed-worker isn't running |
