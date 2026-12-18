# RBI worker container

Runs the isolated-browser service: mediasoup, Playwright/Chromium, FFmpeg, Xvfb and
PulseAudio. The backend runs **one container per user** (`RBI_MAX_SESSIONS=1`), launched
on demand and torn down when idle — see the lifecycle section of the walkthrough.

Architecture and code walkthrough: [`src/services/rbi-engine/README.md`](../README.md).

## Building

The image is not started by `docker compose up`; the backend launches it per user via
the Docker socket. Build it once so that image exists:

```sh
docker compose build rbi-worker      # produces cloudvault/rbi-worker:latest
```

`RBI_WORKER_SECRET` must be set before a container runs — the worker exits rather than
run unauthenticated. To smoke-test one container by hand:

```sh
docker run --rm --init --shm-size=1gb -e RBI_WORKER_SECRET=dev \
  -p 127.0.0.1:4200:4200 cloudvault/rbi-worker:latest
curl localhost:4200/health           # {"ok":true,"active":0,"max":4,"sessions":[]}
```

## TypeScript with no build step

The worker is TypeScript run directly: `node server.ts`. Node strips the type
annotations at load, so the image has no compile stage and ships no `typescript` —
which is why relative imports name the real file (`./config.ts`, not `./config.js`)
and why `tsconfig.json` sets `allowImportingTsExtensions` with `erasableSyntaxOnly`.
The base image is on Node 24; running `npm start` on the host needs Node 22.18+ or
23.6+, where stripping is on by default.

Stripping erases types, it does not check them. `tsc` is the checker and runs
separately — it is excluded from the backend's `tsconfig.build.json` because this is
a different program with a different import convention:

```sh
npm run typecheck                    # in this directory
pnpm typecheck:worker                # from apps/api
```

## Two FFmpeg processes, on purpose

Video and audio are captured by **separate** processes. With both inputs in one process
FFmpeg reads them in timestamp order, and PulseAudio's lagging capture timestamps stall
the video pipeline. Measured key-to-pixel latency, everything else identical:

| Configuration | Latency |
|---|---|
| One process, x11grab + pulse | 1397ms |
| One process, video only | 64ms |
| **Two processes, video + audio** | **64–96ms** |

Do not merge them back into one command.

## Measured (1920x1080 @ 60fps)

| Stage | Time |
|---|---|
| Keypress → X framebuffer (Chromium paint) | ~7ms |
| Key → decoded pixel, end to end | **64–81ms** |
| Video jitter buffer at the client | 2–10ms |
| Audio jitter buffer at the client | ~30ms |
| Decode | ~0.7ms |

Zero dropped frames, zero freezes, zero audio concealment. Roughly 1.5 CPU cores per
session. Connecting within a few seconds of a restart can leave the audio buffer
ballooned; reconnecting settles it.

## Ports

| Port | Purpose | Published |
|---|---|---|
| 4200 | Signalling (backend only) and the input WebSocket (browser). Published on the host as `RBI_SIGNAL_PORT_MIN` + slot | yes |
| 40000-40049 | One per connected client; WebRTC media. The backend narrows this to a slice of `RBI_MEDIA_PORTS_PER_CONTAINER` ports per container and publishes it at `RBI_MEDIA_PORT_MIN` + slot × slice | yes |
| 41000-41999 | FFmpeg → mediasoup ingest | no, container-internal |

## The profile volume

The container is disposable, the profile is not. The backend mounts a named volume per
user at `/profile` (`RBI_PROFILE_ROOT`), and Chromium runs against
`/profile/<ownerId>/chromium` as its user data dir — cookies, logins and local storage
outlive the container. The image creates `/profile` owned by `pwuser` so a fresh volume
inherits a writable owner; do not change that or Chromium will fail to launch.

The image also installs **branded Google Chrome** (`RBI_BROWSER_CHANNEL=chrome`), because
Google refuses sign-in on the bundled Chromium build. Setting the variable empty falls
back to Chromium, as does a missing Chrome binary — with a warning in the worker log.

Design notes, including tab restore and the teardown grace period, are in the
[walkthrough](../README.md#the-profile-volume).

```sh
docker volume ls --filter label=cloudvault.rbi.profile      # one per user
docker volume rm cloudvault-rbi-profile-<userId>            # wipe a user's browsing data
```

Nothing prunes these yet: they persist until removed by hand.

## Environment

The backend sets these per container from its `.env` (see `.env.example`); the full list
is in [README.md](README.md#configuration). The ones that matter most: `RBI_MAX_CONTAINERS`
(concurrency cap, in the backend), `RBI_WIDTH`/`RBI_HEIGHT`/`RBI_FRAMERATE`
(client follows automatically), `RBI_ALLOWED_ORIGINS`, and `MEDIASOUP_ANNOUNCED_IP`
(must be reachable from the user's browser).
