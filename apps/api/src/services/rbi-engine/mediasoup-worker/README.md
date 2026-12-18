# RBI worker

The container behind the Browser app. One instance runs per user and holds that user's sessions. Each session gets:
- an Xvfb display and a PulseAudio sink
- Chrome, driven by Playwright
- two FFmpeg capture processes
- a mediasoup router that forwards video and audio to the user's browser over WebRTC

```
Xvfb :100+n ─┬─ Chrome (Playwright, persistent profile) ◀── CDP / XTEST ◀── WebSocket /input ◀── client
PulseAudio  ─┤
             ├─ FFmpeg x11grab → H.264 ── RTP+RTCP ─▶ PlainTransport ─┐
             └─ FFmpeg pulse   → Opus  ── RTP+RTCP ─▶ PlainTransport ─┴▶ Router ─▶ WebRtcTransport ─▶ client
```

| Doc | Covers |
|---|---|
| [../README.md](../README.md) | Full walkthrough: capture, transport, input, security, per-user lifecycle, profile volume |
| [README.docker.md](README.docker.md) | Building the image, ports, the profile volume, measured latency |

## Running

The backend starts this container itself, one per user, through the Docker socket. You only need to build the image:

```sh
cd apps/api
docker compose build rbi-worker      # cloudvault/rbi-worker:latest
```

To smoke-test it by hand, see [README.docker.md](README.docker.md#building). The worker is TypeScript run directly by Node (`node server.ts`), with no build step.

## HTTP API

Every route except `/health` requires `Authorization: Bearer $RBI_WORKER_SECRET`. Session routes also require `X-RBI-Owner: <userId>` and only act on that owner's sessions. Only the backend calls these routes; the browser never does.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Liveness, active session and client counts |
| GET | `/router-capabilities` | mediasoup router RTP capabilities |
| GET | `/stats` | Session statistics |
| POST | `/sessions` | Create or reuse the owner's session (`persistent` or `anonymous`) |
| DELETE | `/sessions/:id` | Close a session |
| POST | `/sessions/:id/transport` | Create the WebRtcTransport and mint the input token |
| POST | `/sessions/:id/transport/connect` | DTLS connect |
| POST | `/sessions/:id/consume` | Video and audio consumers (created paused) |
| POST | `/sessions/:id/consume/resume` | Resume a consumer once the client transport is up |
| GET | `/sessions/:id/home` | List the browser's Home folder (`Downloads`, `CloudVault`) |
| POST | `/sessions/:id/home/import` | Stream a CloudVault file into `Home/CloudVault` |
| GET | `/sessions/:id/home/file` | Stream a Home file back (to save it into CloudVault) |
| WS | `/input?token=…` | Mouse, wheel, keys, paste, navigation, tabs, file chooser; the browser connects here directly |

## Configuration

The backend sets most of these per container. Defaults are in `src/config.ts`.

| Variable | Default | Notes |
|---|---|---|
| `PORT` | 4200 | Signalling HTTP and the input WebSocket |
| `RBI_WORKER_SECRET` | — | Required; the worker exits without it |
| `RBI_ALLOWED_ORIGINS` | `http://localhost:3000` | Origins allowed to open the input WebSocket |
| `RBI_MAX_SESSIONS` | 4 | The backend passes 1 (one container per user) |
| `RBI_SESSION_IDLE_MS` | 300000 | Close a session with no input socket attached after this long |
| `RBI_START_URL` | empty | First page of a new tab |
| `RBI_PROFILE_ROOT` | OS temp dir | `/profile` in the container (the per-user volume) |
| `RBI_MAX_RESTORED_TABS` | 8 | Tabs reopened from the previous session |
| `RBI_MAX_IMPORT_BYTES` | 512 MiB | Largest file importable into Home |
| `RBI_BROWSER_CHANNEL` | `chrome` | Empty uses the bundled Chromium |
| `RBI_NATIVE_UI` | true | Inject input through XTEST so Chrome's own UI is usable |
| `RBI_WIDTH` / `RBI_HEIGHT` / `RBI_FRAMERATE` | 1920 / 1080 / 60 | The client scales to whatever the worker reports |
| `RBI_BASE_DISPLAY` | 100 | First Xvfb display number |
| `RBI_VIDEO_BITRATE` / `RBI_AUDIO_BITRATE` | 6M / 128k | |
| `RBI_AUDIO_ENABLED` | 1 | `0` disables audio capture |
| `MEDIASOUP_ANNOUNCED_IP` | 127.0.0.1 | Address in ICE candidates; must be reachable from the user's browser |
| `MEDIASOUP_CLIENT_MIN_PORT` / `MAX_PORT` | 40000 / 40049 | WebRTC ports (the backend gives each container its own slice) |
| `MEDIASOUP_MIN_PORT` / `MAX_PORT` | 41000 / 41999 | FFmpeg → mediasoup ingest, container-internal |

## Type-checking

```sh
npm run typecheck                         # in this directory
pnpm --filter api typecheck:worker        # from the repo root
```
