# CloudVault — backend

Express 5 + TypeScript (ESM) API for CloudVault: file storage on Cloudflare R2, MongoDB
for metadata, Redis for sessions and BullMQ queues, Stripe for billing, and a Remote
Browser Isolation service that streams a real browser to the client over WebRTC.

## Requirements

| | Version | Notes |
|---|---|---|
| Node.js | 22+ | ESM with `nodenext` resolution |
| pnpm | 10+ | `corepack enable` |
| Docker | any recent | MongoDB, Redis, and the browser worker |
| ffmpeg | optional | Only for local video thumbnail work outside Docker |

## Setup

```sh
pnpm install
cp .env.example .env
```

Fill in `.env`. Two secrets can be generated right away:

```sh
echo "JWT_SECRET=$(openssl rand -base64 32)" >> .env
echo "RBI_WORKER_SECRET=$(openssl rand -base64 32)" >> .env
```

The rest (Google OAuth, R2, Stripe, Resend) come from those providers' dashboards.
`.env.example` says where each one is found.

## Running

Start the infrastructure, then the API with hot reload:

```sh
docker compose up -d mongo redis     # Mongo replica set on :27018, Redis on :6380
pnpm dev                             # API on :4000
```

Mongo is published on **27018** and Redis on **6380** so they do not collide with local
installs — that is what `.env.example` points at. The first Mongo start initialises the
replica set, which takes a few seconds; the container reports `healthy` when ready.

### With the browser app

The Remote Browser Isolation feature needs its worker container:

```sh
docker compose up -d rbi-worker      # signalling on :4200, media on :40000-40049
```

`RBI_WORKER_SECRET` must be set before this starts — the worker exits rather than run
unauthenticated. See [src/services/rbi-engine/README.md](src/services/rbi-engine/README.md) for how it works.

### Everything in Docker

```sh
docker compose up --build
```

The media worker encodes on the CPU by default. On a machine with an NVIDIA GPU, set
`IS_GPU_MACHINE=true` in `.env` to give it the GPU (NVENC).

To offload video transcoding and embedding inference to rented GPUs instead, deploy the Modal
app once (`pnpm modal:deploy`, after the one-time secret setup in `.env.example`) and set
`COMPUTE_BACKEND=modal` with the `MODAL_*` variables. Both workers check the credentials and the
deployed app at startup. The flag is read when each worker starts, so restarting with a
different value switches every pending job.

In this mode set `RBI_WORKER_URL=http://rbi-worker:4200` in `.env`; the API reaches the
worker by service name instead of the published port.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | API with hot reload (`tsx watch`) |
| `pnpm dev:embed` | Embedding worker with hot reload (`embedFile` queue) |
| `pnpm dev:media` | Media worker with hot reload (`mediaProcessing` queue) |
| `pnpm modal:deploy` | Deploy the Modal GPU app (`src/services/modal/app.py`) |
| `pnpm build` | Type-check and emit to `dist/` |
| `pnpm start` | Run the built server |
| `pnpm lint` / `pnpm lint:fix` | Biome lint |
| `pnpm format` | Biome formatter |
| `pnpm check` | Lint, format and organise imports in one pass |
| `pnpm email` | React Email preview on :3001 |

## Layout

```
src/
  api/v1/<feature>/         routes → schema (Zod) → controller → use-cases
  db/models/                Mongoose models
  queues/ workers/          BullMQ producers and consumers
  services/rbi-engine/      Remote browser: notes, worker client, the worker, its container
  lib/                      storage, email, Stripe, thumbnails, helpers
  middleware/               auth, validation, errors, device and timezone
reports/                    Build and performance write-ups
```

Requests flow `routes → validateSchema → controller → use-case`. Controllers stay thin
and never talk to the database directly; use-cases throw `AppError` and the error
middleware turns those into responses.

## Troubleshooting

| Symptom | Cause |
|---|---|
| `Missing required environment variable: X` | `.env` is incomplete — compare against `.env.example` |
| API starts but every request 500s on Mongo | Replica set still initialising, or `MONGODB_URI` missing `?replicaSet=rs0` |
| `EADDRINUSE :4000` | A stale `docker compose` backend container holds the port: `docker compose stop backend` |
| Browser app never connects | `docker compose ps rbi-worker`, then `curl localhost:4200/health` |
| Worker exits immediately | `RBI_WORKER_SECRET` is not set in `.env` |
