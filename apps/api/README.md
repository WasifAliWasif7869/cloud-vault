# CloudVault — backend

Express 5 + TypeScript (ESM) API for CloudVault:
- File storage on Cloudflare R2, with metadata in MongoDB.
- Redis for cookie sessions, BullMQ queues and Socket.IO fan-out.
- Qdrant for semantic search, Stripe for billing and Resend for email.
- A Remote Browser Isolation service that streams a real browser to the client over WebRTC.

For how the pieces fit together, see [ARCHITECTURE.md](../../ARCHITECTURE.md). For the full-stack setup (web, admin, CDN worker, Modal), see [INSTALLATION.md](../../INSTALLATION.md).

## Requirements

| | Version | Notes |
|---|---|---|
| Node.js | 22+ | ESM with `nodenext` resolution |
| pnpm | 10+ | `corepack enable` |
| Docker | any recent | MongoDB, Redis, Qdrant, the media worker and the per-user browser containers |
| ffmpeg, poppler (`pdftotext`), tesseract (`eng` + `urd`) | any | Only when running the API or embed worker outside Docker; the Docker image ships them |

## Setup

```sh
pnpm install          # from the repo root
cp .env.example .env
```

Fill in `.env`. Three secrets can be generated right away. Replace the empty or placeholder lines in `.env` with these:

```sh
openssl rand -base64 32   # RBI_WORKER_SECRET — API ↔ browser worker
openssl rand -base64 32   # CDN_SECRET        — must match the cdn-worker's secret
openssl rand -base64 32   # ZIP_PLAN_SECRET   — signs resumable ZIP downloads
```

The rest come from the providers' dashboards: Google OAuth, R2, Stripe, Resend, Groq and/or OpenRouter, and optionally Cloudflare Workers AI and Modal. `.env.example` says where each one is found.

## Running

Start the infrastructure, then the API with hot reload:

```sh
docker compose up -d mongo redis qdrant   # Mongo on :27018, Redis on :6380, Qdrant on :6333/:6334
pnpm dev                                  # API on :4000
```

The datastores are published on non-default ports so they do not collide with local installs: Mongo on **27018**, Redis on **6380**. `.env.example` points at those ports. On its first start, Mongo initialises the replica set, which takes a few seconds. The container reports `healthy` when it is ready.

### Background workers

Uploads are only fully processed when both workers run:

```sh
pnpm dev:embed      # embedding worker: text/OCR/transcripts → Qdrant (embedFile queue)
npm --prefix src/services/media-worker install   # once
pnpm dev:media      # media worker: thumbnails, HLS, storyboards (mediaProcessing queue)
```

Every other queue (email, Drive sync, cleanup, billing sync, …) runs inside the API process.

### Media delivery

Thumbnails, originals and HLS segments are served by the Cloudflare Worker in `src/services/cdn-worker`, not by this API. Run it locally with `npm install && npm run dev` in that folder (port 8797). Put the same `CDN_SECRET` in its `.dev.vars`.

### With the browser app

The Remote Browser Isolation feature runs one worker container **per user**. The API starts these containers on demand through the Docker socket and removes them when idle. Build the image once:

```sh
docker compose build rbi-worker      # produces cloudvault/rbi-worker:latest
```

It is never started by `docker compose up`.
- `RBI_WORKER_SECRET` must be set: a worker exits rather than run unauthenticated.
- Each container publishes one signalling port, starting at `RBI_SIGNAL_PORT_MIN` (4200), and a slice of media ports, starting at `RBI_MEDIA_PORT_MIN` (40000).

See [src/services/rbi-engine/README.md](src/services/rbi-engine/README.md) for how it works.

### Everything in Docker

```sh
docker compose build rbi-worker
docker compose up -d --build
```

This starts `mongo`, `redis`, `qdrant`, `backend`, `embed-worker` and `media-worker`.
- Compose overrides the datastore URLs and the RBI host settings (`RBI_WORKER_REACH_HOST=host.docker.internal`, `RBI_PUBLISH_HOST=0.0.0.0`), so the same `.env` works.
- The backend mounts `/var/run/docker.sock` so it can launch the browser containers next to itself.

The media worker encodes on the CPU by default. On a machine with an NVIDIA GPU and the NVIDIA Container Toolkit, set `IS_GPU_MACHINE=true` in `.env` to give it the GPU (NVENC). Scale it out with `docker compose up -d --scale media-worker=N`.

To offload video transcoding and embedding inference to rented GPUs instead:
1. Do the one-time secret setup described in `.env.example`.
2. Deploy the Modal app once with `pnpm modal:deploy`.
3. Set `COMPUTE_BACKEND=modal` and the `MODAL_*` variables.

Both workers check the credentials and the deployed app at startup. Each worker reads the flag when it starts, so restarting with a different value switches every pending job. Video analysis is only available on Modal.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | API with hot reload (`tsx watch`) |
| `pnpm dev:embed` | Embedding worker with hot reload (`embedFile` queue) |
| `pnpm dev:media` | Media worker with hot reload (`mediaProcessing` queue) |
| `pnpm modal:deploy` | Deploy the Modal GPU app (`src/services/modal/app.py`) |
| `pnpm build` | Type-check and emit to `dist/` |
| `pnpm start` | Run the built server |
| `pnpm typecheck` / `pnpm typecheck:services` | Type-check the API / the browser, media and CDN workers |
| `pnpm lint` / `pnpm lint:fix` | Biome lint |
| `pnpm format` | Biome formatter |
| `pnpm check` | Lint, format and organise imports in one pass |
| `pnpm email` | React Email preview on :3001 |
| `pnpm admin:grant <email> [--revoke]` | Grant or revoke the admin role |

## Layout

```
src/
  api/v1/<feature>/         routes → schema (Zod) → controller → use-cases
  db/models/                Mongoose models
  queues/ workers/          BullMQ producers and consumers
  redis/ qdrant/            Session, cache and vector-store clients
  services/
    rbi-engine/             Remote browser: container manager, worker client, the worker image
    media-worker/           FFmpeg/sharp media pipeline (separate process)
    cdn-worker/             Cloudflare Worker serving media from R2
    modal/                  Modal GPU app (Python)
  lib/                      storage, email, Stripe, chat, inference, thumbnails, helpers
  middleware/               auth, admin, validation, errors, device and timezone
  index.ts                  API process
  embed-worker.ts           Embedding worker process
reports/                    Build and performance write-ups
```

Requests flow `routes → validateSchema → controller → use-case`. Controllers stay thin and never talk to the database directly. Use-cases throw `AppError`, and the error middleware turns those into responses.

## Troubleshooting

| Symptom | Cause |
|---|---|
| `Missing required environment variable: X` | `.env` is incomplete — compare against `.env.example` |
| API starts but every request 500s on Mongo | Replica set still initialising, or `MONGODB_URI` missing `?replicaSet=rs0` |
| `EADDRINUSE :4000` | A `docker compose` backend container holds the port: `docker compose stop backend` |
| Files stay "processing" | The embed worker or media worker is not running |
| Thumbnails and videos don't load | The cdn-worker is not running, or its `CDN_SECRET` differs from `.env` |
| Browser app returns 503 | `RBI_MAX_CONTAINERS` reached, or the `cloudvault/rbi-worker` image is not built |
| Browser app never connects | `docker ps --filter label=cloudvault.rbi`, then `curl localhost:4200/health`; check that `MEDIASOUP_ANNOUNCED_IP` is reachable from the browser |
| Worker exits immediately | `RBI_WORKER_SECRET` is not set in `.env` |
