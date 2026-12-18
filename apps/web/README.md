# CloudVault — web

The user-facing app: a desktop-style shell in the Ubuntu/Yaru look, with a top bar, a dock, an Activities overview and draggable windows. Files, Google Drive, Smart Search, AI Chat, the remote Browser, Analytics and Account Settings all open as windows.

Next.js 16 (App Router) · React 19 · Tailwind 4 · React Query · zustand · Socket.IO client · mediasoup-client.

How it fits with the rest of the system: [ARCHITECTURE.md](../../ARCHITECTURE.md#31-appsweb--the-desktop).

## Setup

Needs the API running (see [INSTALLATION.md](../../INSTALLATION.md)). Create `apps/web/.env`:

```dotenv
NEXT_PUBLIC_BASE_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_ADMIN_APP_URL=http://localhost:3001
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

```sh
pnpm --filter web dev        # http://localhost:3000
```

`pnpm dev` from the repo root also starts it, together with the API and admin.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server on :3000 |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` | ESLint |
| `pnpm contrast` | WCAG contrast check of the theme tokens in `app/globals.css` |
| `node scripts/generate-icons.mjs` | Regenerate the favicon, PWA icons and email logo |

## Layout

```
app/                  routes: /, /auth/*, /callback (OAuth popup), (dashboard)/my-files, google-drive, recent, activity, trashed
features/
  shared/shell/       top bar, dock, Activities, desktop, window registry
  shared/applications/ every windowed app: ai-chat, browser, semantic-search, upload-manager, viewers, …
  <page>/             page-level features (my-files, google-drive, activity, analytics, auth, home)
stores/               zustand stores (windows, uploads, downloads, chat, browser, selection, …)
providers/            React Query, Socket.IO, nuqs, service worker, toaster
lib/                  axios client, routes, IndexedDB, desktop session
workers/              web workers: SHA-256 hashing, spreadsheet parsing
proxy.ts              auth redirect on the `sid` cookie
public/sw.js          minimal service worker (offline fallback, production only)
```

## How it talks to the backend

| Channel | Used for |
|---|---|
| REST via axios (`lib/axios.ts`) | Everything; cookie session (`withCredentials`), `X-Timezone` header, 401 → sign-in |
| Streamed `fetch` | AI chat replies, rendered with Streamdown |
| Socket.IO (listen only) | Live updates: documents, processing progress, notifications, settings, subscription, sessions |
| Presigned PUTs to R2 | Resumable 5 MB multipart uploads, straight to storage |
| CDN Worker (`/d/:id/…`) | Thumbnails, originals and HLS video |
| WebRTC + WebSocket | The remote Browser: video/audio from mediasoup, input to the worker |

Coding conventions for this app are in [CLAUDE.md](CLAUDE.md).
