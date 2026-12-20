# CloudVault — Architecture

CloudVault is a cloud file vault presented as a desktop-like web OS (Ubuntu / Yaru look). Users upload and stream files, sync Google Drive, search their files semantically, chat with an AI that can read their files, and run an isolated remote browser — all inside windows on a virtual desktop.

This document maps every service, how they talk to each other, and where each piece lives. For setup, see [INSTALLATION.md](INSTALLATION.md).

---

## 1. Monorepo layout

pnpm workspaces + Turborepo (`pnpm dev` / `build` / `typecheck` / `lint` fan out through `turbo`).

```
cloud-vault/
├── apps/
│   ├── web/        Next.js 16 — user-facing desktop UI            (:3000)
│   ├── admin/      Next.js 16 — admin portal                      (:3001)
│   └── api/        Express 5 + Socket.IO + BullMQ backend         (:4000)
│       └── src/services/
│           ├── media-worker/              FFmpeg/sharp media pipeline (Docker)
│           ├── rbi-engine/mediasoup-worker/  Remote browser container image
│           ├── cdn-worker/                Cloudflare Worker serving media from R2
│           └── modal/app.py               Modal GPU app (Python)
└── packages/
    ├── settings/   @cloudvault/settings — zod schemas, plans, defaults (api + web + admin)
    └── ui/         @cloudvault/ui — Base UI / shadcn-style components + theme (web + admin)
```

```mermaid
flowchart LR
    subgraph packages
        settings["@cloudvault/settings<br/>schemas · plans · defaults"]
        ui["@cloudvault/ui<br/>components · theme.css"]
    end
    web["apps/web"] --> settings
    web --> ui
    admin["apps/admin"] --> settings
    admin --> ui
    api["apps/api"] --> settings
```

---

## 2. System overview

Every running piece and what it talks to.

```mermaid
flowchart TB
    user(("User's browser"))
    adminUser(("Admin's browser"))

    subgraph Frontends
        web["<b>web</b><br/>Next.js :3000<br/>desktop shell · apps · PWA"]
        admin["<b>admin</b><br/>Next.js :3001<br/>portal"]
    end

    subgraph Backend["Backend (apps/api)"]
        api["<b>API process</b><br/>Express 5 · Socket.IO :4000<br/>+ in-process BullMQ workers<br/>+ RBI container manager"]
        embed["<b>embed-worker</b><br/>BullMQ: embedFile"]
        media["<b>media-worker</b><br/>BullMQ: mediaProcessing<br/>FFmpeg · sharp · NVENC"]
        rbi["<b>rbi-worker</b> ×N<br/>one container per user<br/>Chrome · Xvfb · mediasoup"]
    end

    subgraph Data["Datastores"]
        mongo[("MongoDB 8<br/>replica set rs0")]
        redis[("Redis 8<br/>sessions · queues · pub/sub")]
        qdrant[("Qdrant<br/>vectors")]
    end

    subgraph Cloudflare
        r2[("R2 bucket<br/>originals · thumbs · HLS")]
        cdn["<b>cdn-worker</b><br/>Cloudflare Worker"]
        wai["Workers AI<br/>FLUX images · Whisper"]
    end

    subgraph External["Third-party APIs"]
        stripe["Stripe"]
        resend["Resend"]
        google["Google OAuth<br/>+ Drive v3"]
        groq["Groq"]
        openrouter["OpenRouter"]
        modal["Modal GPUs<br/>(optional)"]
        ipapi["ipapi.co"]
    end

    user --> web
    adminUser --> admin
    web -- "REST + cookie sid" --> api
    web <-- "Socket.IO events" --> api
    admin -- "REST + cookie sid" --> api
    web -- "signed PUT (multipart, SHA-256 checked)" --> r2
    web -- "GET /d/:id/… (cookie sid)" --> cdn
    web <-- "WebRTC media + input WS" --> rbi

    cdn -- "auth check /api/v1/edge" --> api
    cdn --> r2

    api --> mongo
    api --> redis
    api --> qdrant
    api --> r2
    api -- "dockerode" --> rbi
    api --> stripe
    api --> resend
    api --> google
    api --> groq
    api --> openrouter
    api --> wai
    api --> ipapi
    api -. "COMPUTE_BACKEND=modal" .-> modal

    embed --> mongo
    embed --> redis
    embed --> qdrant
    embed --> r2
    embed -. "modal" .-> modal

    media --> redis
    media --> r2
    media -. "modal" .-> modal
    modal --> r2

    stripe -- "webhook" --> api
    google -- "Drive push webhook" --> api
```

### Process inventory

| Process | Started by | Port(s) | Talks to |
|---|---|---|---|
| **web** | `pnpm dev` (turbo) | 3000 | API, Socket.IO, R2 (uploads), cdn-worker, rbi-worker |
| **admin** | `pnpm dev` (turbo) | 3001 | API |
| **API** (`apps/api/src/index.ts`) | `pnpm dev` / compose `backend` | 4000 | Mongo, Redis, Qdrant, R2, Docker socket, all third-party APIs |
| **embed-worker** (`src/embed-worker.ts`) | `pnpm dev:embed` / compose `embed-worker` | — | Mongo, Redis, Qdrant, R2, Modal |
| **media-worker** (`src/services/media-worker`) | `pnpm dev:media` / compose `media-worker` | — | Redis, R2, Modal |
| **rbi-worker** (per user) | launched on demand by the API via dockerode | 4200+slot (signalling/input), 40000+slot×10 (media UDP/TCP) | API (HTTP), user's browser (WebRTC + WS) |
| **cdn-worker** | `npm run dev` (wrangler) / Cloudflare | 8797 (dev) | R2 binding, API `/edge` |
| **Modal app** | `pnpm modal:deploy` | — (Modal cloud) | R2 |
| **MongoDB** | compose `mongo` | 27018 → 27017 | — |
| **Redis** | compose `redis` | 6380 → 6379 | — |
| **Qdrant** | compose `qdrant` | 6333 (REST), 6334 (gRPC) | — |

### Which process touches which store

| Process | Mongo | Redis | Qdrant | R2 | Docker |
|---|:-:|:-:|:-:|:-:|:-:|
| API | ✅ | ✅ | ✅ | ✅ | ✅ |
| embed-worker | ✅ | ✅ | ✅ | ✅ | |
| media-worker | | ✅ | | ✅ | |
| rbi-worker | | | | (via API) | |
| cdn-worker | (via API) | | | ✅ binding | |
| Modal | | | | ✅ presigned / secret | |

---

## 3. Frontends

### 3.1 `apps/web` — the desktop

The UI is a GNOME-like shell: a top bar, a dock, an Activities overview, desktop icons, and draggable windows. Every "app" opens as a window managed by a persisted zustand store.

```mermaid
flowchart TB
    subgraph Shell["features/shared/shell"]
        topbar["Top bar<br/>clock · network · notifications · system menu"]
        dock["Dock<br/>pinned · running"]
        activities["Activities overview"]
        desktop["Desktop icons"]
        wm["Window manager<br/>stores/use-windows-store.ts"]
    end

    subgraph Apps["Launchable apps (lib/apps.tsx)"]
        files["Files<br/>My Files · Google Drive · Recent · Activity · Trash"]
        browserApp["Browser (RBI)"]
        search["Smart Search"]
        chat["AI Chat"]
        analytics["Analytics"]
        account["Account Settings"]
    end

    subgraph Viewers["File viewers (window-registry.tsx)"]
        v1["Image"] --- v2["Video (HLS)"] --- v3["PDF"] --- v4["Audio"]
        v5["Text"] --- v6["Spreadsheet"] --- v7["Word"] --- v8["Markdown editor"]
    end

    dock --> wm
    activities --> wm
    desktop --> wm
    wm --> Apps
    files --> Viewers
```

| Concern | How |
|---|---|
| Routing | App Router: `/`, `/auth/sign-in`, `/auth/sign-up`, `/callback` (OAuth popup), `(dashboard)/my-files[/parentId]`, `google-drive[/parentId]`, `recent`, `activity`, `trashed` |
| Auth gate | `proxy.ts` (Next 16 middleware) redirects based on the `sid` cookie |
| Server state | React Query; axios in `lib/axios.ts` → `${NEXT_PUBLIC_BASE_BACKEND_URL}/api/v1`, `withCredentials`, `X-Timezone` header, 401 → sign-in |
| Client state | zustand stores in `stores/` (windows, uploads, downloads, chat, browser, selection, …), nuqs for URL state, IndexedDB via `idb` |
| Realtime | `providers/socket-provider.tsx` — listen-only Socket.IO client |
| Web workers | `workers/hash.worker.ts` (per-part SHA-256 plus SHA-256 of the part digests, via hash-wasm), `workers/spreadsheet.worker.ts` (CSV/XLSX parsing) |
| Chat rendering | Streamdown + `@streamdown/code` (Shiki) on a streamed `fetch` body |
| Remote browser | `mediasoup-client` + raw WebSocket for input |
| PWA | `app/manifest.ts`, `public/sw.js` (registered in production only): network-first dashboard pages with a cached fallback, cache-first `/_next/static`, and offline copies of saved files served from Cache Storage (Range/HEAD aware). Unsaved media passes straight to the CDN |
| Offline files | `features/offline-files`, `stores/use-offline-files.ts`, `/offline` route. "Make available offline" stores the original (videos as one HLS rendition, at most 720p, with all audio tracks, storyboard and captions) in the `cloudvault-offline-files` cache. `app/offline-assets` lists the build's static assets so the whole app shell is precached once per build. Copies stay in sync through socket events and list refetches, and `clearDesktopSession` deletes every `cloudvault-*` cache on sign-out or a 401 |

### 3.2 `apps/admin` — the portal

Routes under `app/(portal)/`: overview, users (+ detail), files, plans, queues (+ per-queue jobs), broadcasts, settings, audit log.

It reuses the web app's `sid` cookie session — no separate login. Access is two-step:

```mermaid
sequenceDiagram
    autonumber
    participant A as Admin portal
    participant API
    participant R as Redis
    participant E as Resend (email)

    A->>API: GET /admin/session (cookie sid)
    API->>API: authMiddleware → role === "admin"?
    API-->>A: { user, verified: false }
    A->>API: POST /admin/session/code
    API->>R: store admin-otp:{userId}
    API->>E: email 6-digit code (sendEmail queue)
    A->>API: POST /admin/session/verify { code }
    API->>R: admin-verified:{sessionHash} (12 h)
    API-->>A: verified ✓
    Note over A,API: Every admin action is written to AdminAuditLog
```

Grant/revoke the role with `pnpm --filter api admin:grant <email> [--revoke]`.

---

## 4. The API (`apps/api`)

### 4.1 Boot sequence (`src/index.ts`)

```mermaid
flowchart LR
    a["createApp()<br/>Express pipeline<br/>+ import worker-loader"] --> b["HTTP server<br/>+ Socket.IO"]
    b --> c["Connect MongoDB<br/>(replica set required)"]
    c --> d["Connect Redis<br/>pub + sub clients"]
    d --> e["startSettingsSync()<br/>subscribe settings:updated"]
    e --> f["Connect Qdrant<br/>ensure collections"]
    f --> g["Connect Modal<br/>(if COMPUTE_BACKEND=modal)"]
    g --> h["Socket.IO Redis adapter"]
    h --> i["startContainerManager()<br/>RBI orphan cleanup + idle sweep"]
    i --> j["listen :4000"]
```

### 4.2 Request pipeline (`src/app.ts`)

```mermaid
flowchart LR
    req([Request]) --> cp[cookieParser] --> cors[cors<br/>allowedOrigins] --> h["res helpers<br/>ok · badRequest · …"]
    h --> body["body parsers<br/>raw for Stripe webhook<br/>json · fileupload · urlencoded"]
    body --> dev[deviceMiddleware<br/>UA + IP] --> tz[timezoneMiddleware]
    tz --> router["/api/v1 router"]
    router --> auth["authMiddleware<br/>sid → Redis session<br/>maintenance gate"]
    auth --> guard["requireFeature(key)<br/>or adminMiddleware"]
    guard --> val["validateSchema (Zod)"] --> ctrl[controller] --> uc[use-case]
    uc --> res([Response])
    uc -. "throw AppError" .-> err[errorMiddleware]
```

Each feature in `src/api/v1/<feature>/` follows `routes → schema (Zod) → controller → use-cases`. Controllers stay thin; use-cases throw `AppError`.

### 4.3 Endpoints

| Mount | Guard | Purpose |
|---|---|---|
| `/auth` | public | Sign-in/up, email OTP verification, Google OAuth login + callback |
| `/settings` | public | `GET /public` — public app settings (plans, feature flags) |
| `/profile` | auth | Profile, avatar, email/password, storage + usage, sessions, notification prefs, tour, logout, delete account |
| `/documents` | auth | File/folder tree, multipart upload (`initiate`/`stitch`/`terminate-upload`), rename/move/trash/restore/delete, resumable ZIP, streaming (range, HLS, storyboard, captions), retry processing |
| `/integrations` | auth | Google Drive connector: OAuth, list/patch/delete, force sync, stats |
| `/search` | auth + `smartSearch` | Hybrid filename + semantic search |
| `/chat` | auth + `aiChat` | Chats CRUD, models, streamed replies, save generated images |
| `/speech` | auth + `dictation` | `POST /transcriptions` (dictation) |
| `/browser` | auth + `browser` | Remote browser: session, WebRTC transport/consume, bookmarks, Home folder import/save |
| `/analytics` | auth | Summary, storage breakdown, ingestion timeline |
| `/activity` | auth | Activity feed |
| `/notifications` | auth | List, unread count, mark read |
| `/payments` | auth | Preview, subscribe, setup intent, cancel, resume |
| `/admin` | auth + admin + OTP step-up | Overview, users, settings, queues, files, broadcasts, audit log |
| `/webhooks` | public (signed) | `POST /stripe`, `POST /google-drive/:connectorId` |
| `/edge` | shared secret | `GET /documents/:id` — authorises CDN Worker requests |

### 4.4 Authentication

Cookie sessions, not JWTs.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant API
    participant R as Redis
    participant G as Google

    alt Email + password
        B->>API: POST /auth/sign-up
        API->>R: otp:{email}
        API-->>B: (OTP emailed via sendEmail queue)
        B->>API: POST /auth/verify-email { otp }
    else Google
        B->>API: GET /auth/google/login
        API-->>B: redirect to Google consent
        B->>G: consent
        G-->>API: /auth/google/callback?code=…
    end
    API->>API: random 32-byte token
    API->>R: session:{sha256(token)} + userSessions:{userId}
    API-->>B: Set-Cookie sid=token (httpOnly)
    Note over B,API: Each request: hash sid → Redis lookup → UA must match → sliding TTL renewal
```

- Session lifetime comes from admin settings (`security.sessionLifetimeDays`).
- `SESSION_COOKIE_DOMAIN` sets a parent domain in production so the CDN Worker on a sibling subdomain receives the cookie.
- New-device sign-ins trigger an email + in-app notification.

**Signing in with a password always needs an emailed code.** `POST /auth/sign-in` checks the password, stores a pending sign-in in Redis, emails a 6-digit code, and sets a short-lived `pending_login` cookie (15 minutes). No session exists yet. `POST /auth/sign-in/verify` checks the code (5 wrong attempts lock it until a new code is sent with `POST /auth/sign-in/resend`). `DELETE /auth/sign-in` cancels.

**Each plan caps how many devices can be signed in at once** (`maxSessions`: Free 1, Pro 3, Premium 10, editable per plan and per user in the admin portal). When a verified sign-in, or a Google sign-in by an existing user, would go over the cap, no session is created. The pending sign-in stays open and the web app shows the signed-in devices (`GET /auth/sign-in/sessions`). The user either picks devices to sign out (`POST /auth/sign-in/complete { sessionIds }`, which signs them out and then creates the session) or cancels. Google sign-in skips the code step; new Google sign-ups always get a session.

The cap is also checked on every authenticated request and socket connection, so lowering it (per plan, per user, or by a downgrade) takes effect without waiting for a new sign-in. If an account has more sessions than its current cap, all of its sessions are signed out and every device has to sign in again. Accounts at or under the cap are left alone, and raising the cap never signs anyone out. The admin portal only accepts 1–100.

### 4.5 Rate limiting

`src/middleware/rate-limit.middleware.ts` counts requests per fixed window in Redis (`rate-limit:<name>:<id>` keys). Limits live in `RATE_LIMITS` in `src/config/constants.ts`. A rejected request gets `429` with `Retry-After` and `RateLimit-*` headers, is logged as a warning, and counts toward `http_rate_limited_total`. If Redis is unreachable, requests are allowed through.

| Limit | Keyed by | Applies to |
|---|---|---|
| 1200 / min | IP | every `/api/v1` route except `/webhooks` and `/edge` |
| 600 / min | session | every signed-in route |
| 20 / 15 min, 10 / 15 min | IP, email | `POST /auth/sign-in` |
| 30 / 15 min | IP | verifying a sign-in code, listing or signing out devices during sign-in |
| 5 / 15 min | IP | `POST /auth/sign-in/resend` |
| 5 / hour | IP | `POST /auth/sign-up` |
| 10 / 15 min | email | `POST /auth/verify-email` |
| 30 / 15 min | IP | `POST /auth/google/login` |
| 10 / hour | user | changing email or password |
| 5 / 15 min | user | requesting an admin step-up code |
| 20 / min, 20 / min, 60 / min, 10 / min | session | AI chat messages, dictation, Smart Search, starting a browser session |

Signed-in limits are keyed by session, so each device an account is signed in on gets its own budget. The plan's device cap is what stops one account from multiplying its budget. Changing email or password and requesting admin codes stay per account, because they protect the account itself.

Per-IP limits use `req.ip`, so they are only as trustworthy as `TRUST_PROXY`. The default (`true`) believes any `X-Forwarded-For` header, which lets a client pick its own IP. Behind a proxy, set `TRUST_PROXY` to the number of proxies in front of the API, for example `1`.

---

## 5. Background jobs (BullMQ on Redis)

All queues except `embedFile` are consumed **inside the API process** (`src/workers/worker-loader.ts`). `embedFile` has its own process; `mediaProcessing` is consumed by the separate media-worker.

| Queue | Producer | Consumer | Notes |
|---|---|---|---|
| `sendEmail` | auth, admin OTP, notifications, payments | API → Resend | 5 attempts |
| `bucketFileCleaner` | documents, profile, drive, dedup | API → delete R2 key/prefix | |
| `generateThumbnail` | upload stitch, chat image save, browser save, drive mirror | API | Routes images/videos → `mediaProcessing`, others → `embedFile` |
| `computeChecksum` | same as above | API | CRC32 for ZIP downloads |
| `mediaProcessing` | generateThumbnail, drive thumbnails, retry | **media-worker** | Progress relayed by `media-progress-worker` (QueueEvents) |
| `mediaProcessed` | **media-worker** | API → `applyProcessedMedia` | Then enqueues `embedFile` |
| `embedFile` | upload / media pipeline | **embed-worker** | Writes vectors to Qdrant |
| `deleteFileEmbeddings` | file deletion | API | Removes Qdrant points |
| `deleteTrashedDocument` | trash (delayed by plan retention) | API | Cancelled on restore |
| `fileDedup` | **repeatable, every 24 h** | API | Content-hash deduplication |
| `driveFullSync` | connecting Drive, token reset | API | Backoff on Drive 429 |
| `driveDeltaSync` | Drive webhook, force sync | API | |
| `driveMirror` | sync | API | Copies Drive file into R2 |
| `driveThumbnail` | sync | API | |
| `driveWebhookRenewal` | **repeatable, every 6 days** | API | Renews Drive push channels |
| `syncSubscription` | Stripe webhook | API | jobId = Stripe event id (idempotent) |

### 5.1 Upload → processing → searchable

```mermaid
sequenceDiagram
    autonumber
    participant W as web
    participant HW as hash.worker
    participant API
    participant R2
    participant Q as BullMQ (Redis)
    participant MW as media-worker
    participant EW as embed-worker
    participant QD as Qdrant

    W->>HW: SHA-256 of every 5 MB part · hash = SHA-256(part digests)
    W->>API: POST /documents/initiate { hash, partHashes, size, mime }
    API->>API: recompute hash from partHashes, store partHashes
    API-->>W: upload id (only missing parts → resumable)
    loop batches of 4 parts
        W->>API: POST /documents/sign-parts/:id { partNumbers }
        API-->>W: header-signed PUTs with x-amz-content-sha256 = stored part hash
        W->>R2: PUT part (direct; R2 rejects bytes that don't match the signed hash)
    end
    W->>API: POST /documents/stitch/:id
    API->>R2: list parts, check count and sizes, complete multipart
    API->>Q: generateThumbnail + computeChecksum
    API-->>W: socket documents-added

    alt image / video
        Q->>MW: mediaProcessing
        MW->>R2: thumbnail (webp) · HLS ladder · storyboard · captions
        MW-->>W: processing-progress (via QueueEvents → socket)
        MW->>Q: mediaProcessed
        Q->>API: applyProcessedMedia → update Mongo
    end
    Q->>EW: embedFile
    EW->>EW: extract text · OCR · transcribe · keyframes
    EW->>QD: upsert text_chunks / visual_frames
    API-->>W: documents-updated / thumbnail-generated
```

### 5.2 Media pipeline (media-worker)

| Job | Output (to R2) |
|---|---|
| **image** | sharp → 300×300 webp thumbnail |
| **video** | single FFmpeg pass → HLS ladder (1080/720/480/144p, capped at source), thumbnail, storyboard sprites + `thumbnails.vtt`, WebVTT captions from text subtitle streams |

Encoder: `MEDIA_VIDEO_ENCODER=auto|nvenc|cpu` — `h264_nvenc` on NVIDIA GPUs, `libx264` otherwise. With `COMPUTE_BACKEND=modal`, video jobs run on Modal GPUs (images stay local).

---

## 6. AI features

### 6.1 Semantic search & embeddings

```mermaid
flowchart LR
    subgraph Extract["Extraction (embed-worker)"]
        txt["Text / code / markdown<br/>→ chunks"]
        pdf["PDF → pdftotext"]
        img["Image → CLIP vector<br/>+ caption / OCR (tesseract eng+urd)"]
        av["Audio / video → Whisper transcript"]
        kf["Video → ffmpeg scene keyframes"]
        va["Video analysis (Modal only)<br/>summary · timeline · tags"]
    end

    subgraph Models
        bge["bge-m3<br/>1024-d text"]
        clip["CLIP ViT-L/14<br/>768-d vision"]
        whisper["Whisper small"]
    end

    txt --> bge
    pdf --> bge
    av --> whisper --> bge
    va --> bge
    img --> clip
    kf --> clip
    img --> bge

    bge --> tc[("Qdrant<br/>text_chunks")]
    clip --> vf[("Qdrant<br/>visual_frames")]

    query(["Search query"]) --> bge2["embed query<br/>(bge-m3 + CLIP text)"]
    bge2 --> tc
    bge2 --> vf
    query --> rx["Mongo filename regex"]
    tc --> merge["merge + rank"]
    vf --> merge
    rx --> merge
```

`src/lib/inference.ts` picks the backend:

| `COMPUTE_BACKEND` | Where inference runs |
|---|---|
| `local` (default) | `@huggingface/transformers` q8 models in-process, lazy-loaded, unloaded after 5 min idle; cached in `MODEL_CACHE_DIR` |
| `modal` | Modal GPU classes `Embedder` and `VideoAnalyst` (`src/services/modal/app.py`) |

### 6.2 AI chat

```mermaid
flowchart LR
    W["web (Streamdown)"] -- "POST /chat/messages<br/>streamed body" --> API
    API --> P{Provider chain}
    P -- "1st" --> groq["Groq<br/>qwen/qwen3.8-27b"]
    P -- "fallback: error · 429 · >10s TTFT · too many tokens" --> or["OpenRouter"]
    API --> tools["Chat tools"]
    tools --> t1["search-files → Qdrant"]
    tools --> t2["generate-image → Workers AI FLUX"]
    tools --> t3["recent-activity · storage-breakdown"]
    tools --> t4["platform-guide · show-action"]
```

- **Dictation:** Groq Whisper → Workers AI Whisper fallback.
- **Daily quotas** (`usage:{userId}:{quota}:{day}` in Redis): AI messages, image generations, smart searches, dictations — limits come from the user's plan.

### 6.3 Modal GPU app (optional)

| Name | GPU | Purpose |
|---|---|---|
| `process_video` | T4 / L4 | Runs the media-worker's video job with NVENC; progress via Modal Queue `cloudvault-media-progress` |
| `Embedder` | T4 / L4 | bge-m3, CLIP, Whisper, Florence-2 (captions/OCR); memory snapshots for fast cold starts |
| `VideoAnalyst` | H100 | vLLM + Qwen3.8-27B-FP8, analyses video in 120 s windows; GPU snapshots |

Inputs are passed as R2 presigned URLs; models live on the Modal volume `cloudvault-models`.

---

## 7. Remote Browser Isolation (the Browser app)

A real Chrome runs in a per-user container on the server; the user sees a WebRTC video stream and sends input over a WebSocket. Nothing from the remote page executes in the user's browser.

```mermaid
flowchart LR
    subgraph Client["User's browser"]
        ui["Browser window<br/>mediasoup-client"]
    end

    subgraph Host["Docker host"]
        api["API :4000<br/>container-manager<br/>worker-client"]
        subgraph C["rbi-worker container (per user)"]
            sig["Express :4200<br/>signalling + /input WS"]
            chrome["Chrome (Playwright<br/>persistent context)"]
            xvfb["Xvfb + PulseAudio"]
            ff["FFmpeg<br/>x11grab→H264 · pulse→Opus"]
            ms["mediasoup Router"]
        end
        vol[("Volume<br/>cloudvault-rbi-profile-userId")]
    end

    ui -- "REST /browser/* (signalling)" --> api
    api -- "dockerode: create / stop" --> C
    api -- "HTTP + Bearer RBI_WORKER_SECRET" --> sig
    ui == "WebRTC (UDP/TCP 40000+)" ==> ms
    ui -- "WS /input?token=…" --> sig
    chrome --> xvfb --> ff -- "RTP" --> ms
    sig -- "CDP / XTEST input" --> chrome
    chrome --- vol
```

**Lifecycle**

1. `POST /browser/session` → the API claims a slot (max `RBI_MAX_CONTAINERS`, default 4, else 503), starts `cloudvault/rbi-worker:latest` with the user's profile volume, and polls `/health`.
2. The client loads router capabilities, creates a recv transport, connects DTLS, consumes video + audio (paused → resumed so the first frame is a keyframe).
3. Input (mouse, keys, paste, tabs, file chooser) goes straight to the container over `ws://…/input?token=…`.
4. An idle sweep (every 30 s) stops containers with no clients for `RBI_IDLE_TIMEOUT_MS` (5 min). The profile volume survives, so cookies, logins and tabs come back next time.

**Security:** shared secret on every API→worker call, per-session input token, Origin check on the WebSocket, owner-scoped sessions, a URL guard blocking private/loopback ranges, and a managed Chrome policy (no `file://`, no sync, no guest mode).

---

## 8. Media delivery (Cloudflare CDN Worker)

Thumbnails, originals and HLS segments are served by a Cloudflare Worker straight from R2 — the API only authorises.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant CW as cdn-worker (edge)
    participant C as Edge cache
    participant API
    participant R2

    B->>CW: GET /d/:docId/hls/master.m3u8 (cookie sid)
    CW->>C: auth decision cached? (sha256(sid+UA)+docId, 60 s)
    alt miss
        CW->>API: GET /api/v1/edge/documents/:docId<br/>X-CDN-Secret · X-Session-Token · X-Client-User-Agent
        API-->>CW: { thumbnail.key, original.key, hls.prefix }
    end
    CW->>R2: BUCKET.get(key, range / etag)
    R2-->>CW: object
    CW-->>B: 200 / 206 / 304 (immutable cache headers)
```

URLs are built by `src/lib/edge-media.ts` from `MEDIA_CDN_URL`.

---

## 9. Google Drive integration

```mermaid
flowchart LR
    connect["Connect Drive<br/>(OAuth, drive scope)"] --> full["driveFullSync"]
    hook["Drive push webhook<br/>/webhooks/google-drive/:id"] --> delta["driveDeltaSync"]
    force["Force sync button"] --> delta
    renew["driveWebhookRenewal<br/>every 6 days"] --> hook
    full --> thumbs["driveThumbnail"]
    delta --> thumbs
    full --> mirror["driveMirror<br/>copy into R2"]
    delta --> mirror
    mirror --> gt["generateThumbnail<br/>+ computeChecksum"]
    gt --> pipeline["media + embedding pipeline"]
    full & delta --> sock["socket drive-sync-updated"]
```

Drive files appear in the Files app under Google Drive; uploads to Drive use Google's resumable session URLs.

---

## 10. Billing (Stripe)

```mermaid
sequenceDiagram
    autonumber
    participant W as web (Stripe Elements)
    participant API
    participant S as Stripe
    participant Q as syncSubscription queue

    W->>API: POST /payments/preview → proration
    W->>API: POST /payments/setup-intent
    W->>S: confirm card
    W->>API: POST /payments/subscribe { plan }
    API->>S: create / update subscription
    S-->>API: POST /webhooks/stripe (signed)
    API->>Q: job (id = event.id)
    Q->>API: update User.subscription in Mongo
    API-->>W: socket subscription-updated + email
```

Plans (`free`, `pro`, `premium`), their limits, prices and Stripe price IDs are admin-editable settings defined in `@cloudvault/settings` (currency PKR).

---

## 11. Settings, realtime, and notifications

### Live settings

```mermaid
flowchart LR
    admin["Admin portal<br/>PUT /admin/settings"] --> api["API validates with<br/>@cloudvault/settings zod"]
    api --> mongo[("Settings doc<br/>(versioned)")]
    api --> pub["Redis PUBLISH<br/>settings:updated"]
    pub --> p1["API process<br/>reload"]
    pub --> p2["other API replicas<br/>reload"]
    api --> sock["socket settings-updated<br/>→ every client"]
    sock --> web["web refetches<br/>GET /settings/public"]
```

Settings sections: plans, feature flags (signups, googleSignIn, googleDrive, smartSearch, aiChat, imageGeneration, dictation, browser), maintenance mode, announcement banner, chat, search, security, notification defaults.

### Socket.IO

- **Auth:** the `sid` cookie from the handshake, resolved against Redis like HTTP requests.
- **Rooms:** one per user id.
- **Emitting from anywhere:** the API uses `@socket.io/redis-adapter`; workers in other processes emit through `@socket.io/redis-emitter`.
- **Events (server → client):** `documents-added|updated|deleted`, `processing-progress`, `thumbnail-generated`, `zip-plan-progress`, `drive-sync-updated`, `activity-added`, `notification`, `notifications-changed`, `session-added`, `sessions-revoked`, `settings-updated`, `subscription-updated`, `browser-transfer`.

### Emails (Resend + React Email)

Welcome, OTP verification, new-device login, password/email changed, payment received/failed, subscription activated/cancel-scheduled/ended/resumed, storage almost full, video ready/failed, Drive disconnected, Drive sync failed, announcement broadcasts. Preview locally with `pnpm --filter api email`.

---

## 12. Data model (MongoDB)

```mermaid
erDiagram
    User ||--o{ Documents : owns
    User ||--o{ Connector : "connects Drive"
    User ||--o{ Chat : has
    User ||--o{ Activity : generates
    User ||--o{ Notification : receives
    User ||--o{ BrowserBookmark : saves
    User ||--o{ UploadingDocuments : "in-progress"
    User ||--o{ AdminAuditLog : "acts (admin)"
    Documents }o--|| Files : "points to blob"
    Documents }o--o| Connector : "from Drive"
    Documents }o--o| Documents : "parentId"
    Chat ||--o{ ChatMessage : contains
    Settings }o--|| User : "updatedBy"

    User {
        string email
        string role "user | admin"
        object subscription "plan, Stripe ids, storage"
        object limitOverrides
        date suspendedAt
    }
    Documents {
        ObjectId userId
        ObjectId parentId
        string type "file | folder"
        bool trashed
        string source "uploaded | GoogleDrive"
    }
    Files {
        string hash "content-addressed"
        string bucketKey "R2"
        string status "processing | ready | failed"
        int refCount
        object meta "HLS, duration, …"
    }
    Connector {
        string accountEmail
        object tokens
        string startPageToken
        object webhook
    }
    ChatMessage {
        string role
        array blocks "text, files, image, action"
    }
    Settings {
        object data
        int version
    }
```

`Files` is the physical, deduplicated blob; `Documents` is the user's view of it. Many documents can point to one file (`refCount`). Activity and read Notifications expire through TTL indexes.

### Redis keys

| Key | Purpose |
|---|---|
| `session:{sha256}` / `userSessions:{userId}` | Login sessions |
| `otp:{email}` | Email verification |
| `pending-login:{sha256}`, `pending-login-code:*`, `pending-login-attempts:*` | Sign-in waiting for its emailed code or for devices to be signed out (15 min) |
| `rate-limit:{limiter}:{ip, session, user or email hash}` | Rate-limit windows |
| `user:{id}` | User cache |
| `admin-otp:*`, `admin-verified:{sessionHash}` | Admin step-up (12 h) |
| `usage:{userId}:{quota}:{day}` | Daily AI/search quotas |
| `settings:updated` (channel) | Settings fan-out |
| `bull:*` | BullMQ queues |
| socket.io adapter channels | Cross-process Socket.IO |

### Qdrant collections

| Collection | Dim | Model | Content |
|---|---|---|---|
| `text_chunks` | 1024 | bge-m3 | Text chunks, PDF text, transcripts, captions/OCR, video analysis |
| `visual_frames` | 768 | CLIP ViT-L/14 | Images and video keyframes |

---

## 13. Deployment topology

```mermaid
flowchart TB
    subgraph CF["Cloudflare"]
        r2[(R2)]
        cdnw["cdn-worker<br/>media subdomain"]
        wai["Workers AI"]
    end

    subgraph DH["Docker host (apps/api/docker-compose.yml)"]
        backend["backend :4000<br/>(mounts docker.sock)"]
        embedw["embed-worker<br/>4 CPUs"]
        mediaw["media-worker<br/>(GPU if IS_GPU_MACHINE=true)"]
        mongo[(mongo)]
        redis[(redis)]
        qdrant[(qdrant)]
        rbis["rbi-worker ×N<br/>(spawned by backend)"]
        vols[("volumes: mongo-data · redis-data ·<br/>qdrant-data · model-cache · rbi profiles")]
    end

    subgraph FE["Frontend hosting"]
        web["web (next start)"]
        admin["admin (next start :3001)"]
    end

    modal["Modal (optional GPUs)"]

    web & admin --> backend
    backend --> mongo & redis & qdrant & r2
    embedw --> mongo & redis & qdrant & r2
    mediaw --> redis & r2
    backend --> rbis
    cdnw --> r2
    cdnw --> backend
    backend -.-> modal
    embedw -.-> modal
    mediaw -.-> modal
```

| Image | Built from | Notes |
|---|---|---|
| backend / embed-worker | `apps/api/Dockerfile` (`runner` target, context = repo root) | node:24-slim + ffmpeg, poppler, tesseract (eng, urd) |
| `cloudvault/media-worker` | `src/services/media-worker/Dockerfile` | node:24-slim + ffmpeg; NVIDIA reservation when `IS_GPU_MACHINE=true` |
| `cloudvault/rbi-worker` | `src/services/rbi-engine/mediasoup-worker/Dockerfile` | Playwright noble + Chrome, ffmpeg, Xvfb, PulseAudio; build-only (`profiles: [worker-image]`) |

The web and admin apps can run anywhere as Next.js apps (`next build && next start`), or from the same compose file with `docker compose --profile frontend up -d --build` (`apps/web/Dockerfile`, `apps/admin/Dockerfile`). Their `NEXT_PUBLIC_*` values are build arguments taken from `apps/api/.env`.

### Observability

`docker compose --profile monitoring up -d` adds Prometheus, Loki, Tempo, Alloy and Grafana, plus MongoDB and Redis exporters. Configs live in `apps/api/monitoring/`.

```mermaid
flowchart LR
  browser["web / admin<br/>(Grafana Faro)"] -- "logs, errors, Web Vitals, traces" --> alloy
  backend["backend / embed-worker"] -- "OTLP traces" --> alloy
  containers["every container's<br/>stdout/stderr"] -- "docker socket" --> alloy
  alloy["Alloy"] --> loki[(Loki)] & tempo[(Tempo)]
  prom[(Prometheus)] -- "scrape /metrics" --> backend & exporters["mongodb / redis exporters,<br/>qdrant"]
  tempo -- "span metrics,<br/>service graph" --> prom
  grafana["Grafana"] --> prom & loki & tempo
```

- **Logs:** `src/lib/logger.ts` (pino). `httpLogger` writes one access-log line per request (method, path without the query string, status, duration, user id). Use `logger` everywhere else, or `req.log` inside a request.
- **Traces:** `src/instrumentation.ts` is loaded with `node --import` before the app. It starts OpenTelemetry only when `OTEL_EXPORTER_OTLP_ENDPOINT` is set. BullMQ jobs join the trace of the request that enqueued them through `bullmq-otel` (`src/queues/queue.config.ts`). The pino instrumentation adds `trace_id`/`span_id` to every log line written inside a span.
- **Metrics:** `src/lib/metrics.ts`: Node.js runtime, `http_request_duration_seconds` by route, `bullmq_queue_jobs` by queue and state.
- **Media worker:** has its own `instrumentation.ts`, `src/logger.ts` and `src/metrics.ts` (`media_job_duration_seconds` by type, compute and status), because it is a separate npm package. On Modal, `run-job.ts` logs JSON lines that Modal prints; tracing stays off there.
- **Browser:** `providers/faro-instrumentation.tsx` in each Next.js app loads Faro lazily when `NEXT_PUBLIC_FARO_URL` is set, and adds `traceparent` to requests to the API.

---

## 14. Further reading

| Topic | File |
|---|---|
| Backend overview | [apps/api/README.md](apps/api/README.md) |
| RBI internals | [apps/api/src/services/rbi-engine/README.md](apps/api/src/services/rbi-engine/README.md) |
| RBI container ports and volumes | [apps/api/src/services/rbi-engine/mediasoup-worker/README.docker.md](apps/api/src/services/rbi-engine/mediasoup-worker/README.docker.md) |
| All environment variables | [apps/api/.env.example](apps/api/.env.example) |
| Setup | [INSTALLATION.md](INSTALLATION.md) |
