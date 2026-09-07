# Remote Browser Isolation — build & performance report

**Date:** 2026-09-06
**Scope:** Everything done to take the browser app from a static shell to a live isolated
browser streamed over WebRTC — the frontend Connect flow, the backend signalling and engine,
the move off macOS capture devices into a container, and the latency investigation.

**Headline result:** working end-to-end remote browser at **~60–90ms glass-to-glass**, down
from **~250ms** at first light. The single biggest win was removing the audio track, which was
costing ~255ms of *video* latency through Chrome's A/V sync.

---

## 1. Summary of what shipped

| Layer | Location | Responsibility |
|---|---|---|
| Connect UI | `cloud-vault-frontend/features/shared/applications/browser/components/browser-toolbar.tsx` | Connect / Connecting / Disconnect button |
| Session manager | `.../browser/lib/rbi-session.ts` | `RTCPeerConnection`, DataChannel, receiver tuning |
| Signalling call | `.../browser/lib/apis.ts` | `POST /browser/connect` |
| Remote screen | `.../browser/components/browser-screen.tsx` | `<video>` + mouse / wheel / keyboard forwarding |
| Coordinate mapping | `.../browser/lib/browser.ts` | `getRemoteCoords` — letterbox-aware scaling |
| UI state | `cloud-vault-frontend/stores/use-browser-store.ts` | `connection`, `stream` |
| HTTP endpoint | `src/api/v1/browser/` | Auth-protected routes / schema / controller / use-case |
| WebRTC session | `src/services/rbi-engine/index.ts` | werift peer, tracks, DataChannel, teardown |
| Remote browser | `src/services/rbi-engine/browser-session.ts` | `chromium.connect`, CDP input dispatch |
| RTP receiver | `src/services/rbi-engine/media-receiver.ts` | UDP sockets, fan-out to subscribers |
| Worker image | `docker/rbi-worker/` | Xvfb + PulseAudio + Chromium + ffmpeg |

### Request flow

```
Browser app ──POST /api/v1/browser/connect (SDP offer)──▶ Express ──▶ rbi-engine
rbi-engine  ──chromium.connect(ws://…:5400/rbi)────────▶ worker container
worker ffmpeg ──RTP VP8 (+Opus) → UDP 5000/5002────────▶ backend ──werift──▶ <video>
Browser app ──DataChannel: mouse / wheel / key / navigate──▶ backend ──CDP──▶ Chromium
```

---

## 2. Chronology — what we did, and what each step changed

### Phase 1 — Connect button and signalling

**Goal:** a Connect button in the existing browser app that establishes a real session.

Backend, created:
- `src/services/rbi-engine/media-pipeline.ts` (ffmpeg spawn + RTP sockets — later split apart)
- `src/services/rbi-engine/browser-session.ts` (Playwright launch + CDP input dispatch)
- `src/services/rbi-engine/input-events.ts` (Zod discriminated union for DataChannel messages)
- `src/services/rbi-engine/index.ts` (`createRbiSession`: werift peer, tracks, cleanup)
- `src/api/v1/browser/{browser.routes.ts, browser.controller.ts, browser.schema.ts}`
- `src/api/v1/browser/use-cases/connect-browser-session.ts`

Backend, modified:
- `src/api/v1/index.ts` — mounted `browserRouter` behind `authMiddleware`
- `src/config/constants.ts` — RBI viewport, RTP ports, STUN server, start URL
- `src/config/index.ts` — `rbi.captureDevice`

Frontend, created:
- `.../browser/lib/apis.ts`, `.../browser/lib/rbi-session.ts`, `.../browser/components/browser-screen.tsx`

Frontend, modified:
- `.../browser/lib/browser.ts` — `REMOTE_VIEWPORT`, `getRemoteCoords`
- `.../browser/components/browser-toolbar.tsx` — Connect button; address bar and reload now
  also send `navigate` over the DataChannel
- `.../browser/components/browser-viewport.tsx` — renders the stream, adds a connecting state
- `.../browser/index.tsx` — tears the peer connection down on window close
- `stores/use-browser-store.ts` — `connection`, `stream`, reset on `endSession`

**Reflections:** two deliberate deviations from the reference script. Its RTP sockets were
bound *inside* `/connect`, so a second connect would have thrown `EADDRINUSE` — sockets are now
bound once with per-session subscribers. Chromium and ffmpeg start lazily on first connect
instead of at boot, so the rest of the backend still runs on a machine with no display. Added
wheel events (a viewport you can't scroll isn't usable) and a 2s ICE-gathering wait before
POSTing the offer.

### Phase 2 — deprecated `keyCode`, listener cleanup

- Client sends `{ down, key }` only; `event.keyCode` gone
- `input-events.ts` dropped `keyCode` from the schema
- `browser-session.ts` switched key dispatch to `page.keyboard.down/up` (Playwright owns the
  `code → virtual key` table), so the session object became `{ page, cdp }`
- `browser-screen.tsx` gained `KEY_LISTENER_OPTIONS`, passed to both `addEventListener` and
  `removeEventListener`

**Reflection:** moving keys to Playwright also bought correct modifier tracking and shifted
characters, which the hand-rolled `windowsVirtualKeyCode` path got wrong.

### Phase 3 — off macOS, into a container

Created `docker/rbi-worker/`:
- `Dockerfile` — `mcr.microsoft.com/playwright:v1.62.1-noble` + ffmpeg, Xvfb, PulseAudio, x11-utils
- `entrypoint.sh` — Xvfb `:99` → PulseAudio null sink → browser server → ffmpeg, with `wait -n`
- `browser-server.js` — `chromium.launchServer` on `:5400/rbi`
- `README.md`

Modified:
- `docker-compose.yml` — `rbi-worker` service; backend gets `RBI_BROWSER_WS_ENDPOINT`
- `src/config/index.ts` — `rbi.captureDevice` → `rbi.browserWsEndpoint`
- `src/config/constants.ts` — dropped `RBI_VIEWPORT` / `RBI_RESOLUTION` (container owns the screen)
- `media-pipeline.ts` → `media-receiver.ts` — no longer spawns ffmpeg, only receives
- `browser-session.ts` — `chromium.connect(...)` with `viewport: null`

| | Proof of concept (macOS) | Container |
|---|---|---|
| Display | AVFoundation screen `1` | Xvfb `:99`, 1280x720x24 |
| Audio | BlackHole 2ch loopback | PulseAudio null sink + monitor |
| Browser | `chromium.launch` in-process | Playwright browser server, `chromium.connect` |
| Capture | `-f avfoundation -i "1:BlackHole 2ch"` | `-f x11grab -i :99.0` (+ `-f pulse`) |

**Reflection:** the browser deliberately lives in its own container rather than in the backend
image — the backend keeps hot reload, stays lean, and WebRTC negotiation stays on the host,
which sidesteps container NAT entirely for local development.

### Phase 4 — bring-up, and the bugs it exposed

| Observation | Diagnosis | Change |
|---|---|---|
| `RBI browser server listening on ws://[::1]:5400/rbi` | `launchServer` binds `localhost` inside the container; the published port had nothing to forward to | `host: "0.0.0.0"` |
| Page measured `1279x632`, outer `1279x719` | `--kiosk` does not apply to windows Playwright opens for a new context — ~87px of toolbar above the content | CDP `Browser.setWindowBounds` → `windowState: "fullscreen"`; dropped the dead `--kiosk` arg |
| `_XSERVTransmkdir: euid != 0` | `/tmp/.X11-unix` missing, non-root can't create it | Created in the image with mode 1777 |
| `Thread message queue blocking` | ffmpeg input queues too small for two live inputs | `-thread_queue_size 512` on both |
| `POST /browser/connect` → 404 | Port 4000 held by a stale compose `backend` container (image built 2026-08-29, predates the route) | `docker compose stop backend`, run `pnpm dev` on the host |

**Verification at this point:** `chromium.connect` from the host succeeded (Chromium
151.0.7922.34), CDP mouse and key dispatch accepted, and **208 video + 243 audio RTP packets
arrived in 3 seconds** on the exact ports the backend binds. Route probe went from `404` to
`401` once the right server owned the port.

### Phase 5 — latency

1. **Client:** `minimizePlayoutDelay()` sets `jitterBufferTarget = 0` and `playoutDelayHint = 0`
   on every receiver after `setRemoteDescription`.
2. **Encoder:** `-lag-in-frames 0`, `-error-resilient 1`, `-cpu-used` via `RBI_CPU_USED` (6).
3. **Timestamps:** `-use_wallclock_as_timestamps 1` on both inputs, to put capture on one timeline.
4. **Audio:** made switchable via `RBI_AUDIO_ENABLED`; the ffmpeg command builds its input and
   output arrays conditionally. Pinned to `0` in `.env`.
5. **Framerate:** `RBI_FRAMERATE` default 60, with `-g "$RBI_FRAMERATE"` so keyframes stay 1/sec.

**Reflection on the order things were learned:** step 1 alone did *nothing* — the buffer got
*worse* (190 → 279ms). That anomaly is what exposed the real cause: `minPlayoutDelay: 0.329`
showed a 330ms floor being imposed on the player, which no receiver-side hint can override.
PulseAudio was suspected and measured innocent (sink 9.9ms). Disabling audio collapsed the
buffer to 24ms, confirming Chrome was padding *video* to hold sync with a stream whose timing
it couldn't trust — and the floor moved between container restarts (190 vs 279ms), which is the
signature of a per-run timestamp offset rather than a fixed cost.

---

## 3. The measurements

### 3.1 Configuration A — 30fps, `cpu-used 4`, **audio on**

| Stat | Value |
|---|---|
| bytesReceived | 2,063,503 bits/s |
| framesReceived/s · framesDecoded/s | 29.985 · 29.985 |
| keyFramesDecoded/s | 0.9995 |
| totalDecodeTime/frame | 2.438ms |
| totalInterFrameDelay/frame | 33.40ms |
| interFrameDelayStDev | 8.597ms |
| qpSum/framesDecoded | 30.13 |
| **jitterBufferDelay** | **189.93ms** |
| jitterBufferTargetDelay | 206.00ms |
| jitterBufferMinimumDelay | 37.11ms |
| totalProcessingDelay | 192.42ms |
| totalAssemblyTime | 5.182ms |

Reading: pipeline healthy (no dropped frames, cheap decode), but the buffer holds 190ms when
jitter only requires 37ms. ~150ms of pure smoothing on a loopback link.

### 3.2 Configuration B — 30fps, `cpu-used 6`, `lag-in-frames 0`, client `jitterBufferTarget = 0`, **audio on**

| Stat | Value | vs A |
|---|---|---|
| bytesReceived | 2,855,042 bits/s | ↑ |
| framesReceived/s · framesDecoded/s | 30.997 · 29.997 | = |
| framesDropped (cumulative) | 12 | |
| keyFramesDecoded/s | 0.9999 | = |
| totalDecodeTime/frame | 3.265ms | |
| interFrameDelayStDev | 8.634ms | = |
| qpSum/framesDecoded | **5.1** | much sharper |
| **jitterBufferDelay** | **278.82ms** | **worse** |
| jitterBufferTargetDelay | 315.00ms | worse |
| jitterBufferMinimumDelay | 37.04ms | = |
| totalProcessingDelay | 282.13ms | worse |
| **minPlayoutDelay** | **0.329 s** | the imposed floor |
| jitter | 0.017 | |
| packetsLost · nackCount · pliCount | 0 · 0 · 3 | |

Reading: encoder flags worked (qp 30 → 5.1), the buffer knob did not — because the floor is
imposed by sync, not chosen by the jitter estimator.

### 3.3 Configuration C — 30fps, same flags, **audio off**, wallclock timestamps

| Stat | Value | vs B |
|---|---|---|
| bytesReceived | 1,477,539 bits/s | ↓ (static screen) |
| framesReceived/s · framesDecoded/s | 29.982 · 29.982 | = |
| framesDropped (cumulative) | 9 of 3232 | |
| totalDecodeTime/frame | 2.500ms | ↓ |
| totalInterFrameDelay/frame | 33.83ms | = |
| interFrameDelayStDev | **6.450ms** | ↓ from 8.63 |
| qpSum/framesDecoded | 5.5 | = |
| **jitterBufferDelay** | **24.22ms** | **↓ 254ms** |
| jitterBufferTargetDelay | 29.75ms | ↓ 285ms |
| jitterBufferMinimumDelay | 29.75ms | target now sits *at* the minimum |
| totalProcessingDelay | 26.78ms | ↓ 255ms |
| **minPlayoutDelay** | **0** | floor gone |
| jitter | 0.005 | ↓ from 0.017 |
| packetsLost · freezeCount · totalFreezesDuration | 0 · 0 · 0 | |
| totalAssemblyTime | 0.587ms | |

### 3.4 Configuration D — 60fps, audio off (current)

Client-side stats not yet captured. Container-side: ffmpeg **138.8% CPU** (≈1.4 of 8 cores) on
a blank screen, Xvfb 1.0%, Chromium 0.5%, memory 363.5MiB. Expect 200–300% under real content.

> Note on reading these: the bracketed webrtc-internals values are computed over the most
> recent sampling window, not the session average, which is why config B's cumulative
> `jitterBufferDelay / jitterBufferEmittedCount` (≈90ms) is lower than its current 278.8ms —
> the buffer grew during the session.

### 3.5 Supporting measurements

| Measurement | Value | How |
|---|---|---|
| Container → host network hop | 0.89ms median (0.63 min / 10.62 max) | 20 TCP connects from inside the container |
| RTP arrival | 208 video + 243 audio packets in 3s | host UDP sockets on 5000/5002 |
| PulseAudio sink latency | 9,906 µs (configured 23,220 µs) | `pactl list sinks` |
| PulseAudio monitor source | configured 50,000 µs | `pactl list sources` |
| Window before fullscreen | inner 1279x632, outer 1279x719 | `page.evaluate` |
| Window after fullscreen | inner 1279x719 at (0,0) | `Browser.getWindowBounds` |
| Remote Chromium | 151.0.7922.34 | `browser.version()` |
| Host cores | 8 | `sysctl hw.ncpu` |

### 3.6 Estimated end-to-end budget (configuration C)

| Stage | Time | Basis |
|---|---|---|
| Chromium paint into Xvfb (software) | ~10–20ms | estimate |
| x11grab sampling at 30fps | ~17ms average | half a frame interval |
| libvpx encode | ~10–25ms | estimate |
| Container → host → werift → client | ~2–4ms | measured hop 0.89ms |
| Jitter buffer + decode | 26.8ms | measured |
| **Total** | **~60–90ms** | vs ~250ms at configuration A |

At 60fps the sampling term halves to ~8ms.

---

## 4. Change → effect

| Change | Effect |
|---|---|
| Bind RTP sockets once, fan out per session | Reconnects work; reference would have thrown `EADDRINUSE` |
| Lazy Chromium/ffmpeg start | Backend still boots on a machine with no display |
| ICE gathering wait before POSTing the offer | Removes a timing-dependent connect failure |
| `page.keyboard` instead of raw `dispatchKeyEvent` | No deprecated `keyCode`; correct modifiers and shifted characters |
| Worker container instead of fattening the backend image | Backend keeps hot reload; WebRTC stays on the host |
| `host: "0.0.0.0"` on the browser server | Made the published port actually usable |
| CDP `windowState: fullscreen` + `viewport: null` | Input coordinates line up 1:1 with captured pixels (was ~87px off) |
| `-thread_queue_size 512` | Cleared "Thread message queue blocking" |
| `/tmp/.X11-unix` in the image | Cleared the Xvfb `euid != 0` error |
| `cpu-used 6`, `lag-in-frames 0`, `error-resilient 1` | qp 30 → ~5 (sharper), frame-delivery deviation 8.63 → 6.45ms |
| `jitterBufferTarget = 0` on receivers | No effect while audio was present; with audio off, holds the buffer at its minimum |
| `-use_wallclock_as_timestamps 1` on both inputs | Shared timeline; did not by itself stop the audio DTS warnings |
| `RBI_AUDIO_ENABLED=0` | **−255ms** video latency: 278.8ms → 24.2ms buffer |
| `RBI_FRAMERATE=60`, `-g $RBI_FRAMERATE` | Sampling wait ~17ms → ~8ms; keyframes stay 1/sec; ffmpeg ~139% CPU idle |

---

## 5. Runtime modes

### Mode A — backend on the host, worker in Docker (current)

```sh
docker compose up -d rbi-worker     # .env: RBI_RTP_HOST=host.docker.internal
pnpm dev                            # backend :4000, binds UDP 5000/5002
pnpm dev                            # frontend :3000
```

### Mode B — everything in compose

```sh
docker compose up --build           # remove RBI_RTP_HOST from .env first
```

`backend` reaches the worker at `ws://rbi-worker:5400/rbi`; ffmpeg targets the `backend`
service. Not exercised end-to-end — a containerised backend's ICE candidates still need a port
range and reachable host addresses.

---

## 6. Bugs found and fixed

| # | Symptom | Cause | Fix |
|---|---|---|---|
| 1 | — | `event.keyCode` deprecated | Send `event.key`; Playwright keyboard API |
| 2 | — | `addEventListener` options not mirrored in cleanup | Shared `KEY_LISTENER_OPTIONS` |
| 3 | Would have failed with ECONNREFUSED | Browser server bound `localhost` inside the container | `host: "0.0.0.0"` |
| 4 | Clicks would land ~87px short | `--kiosk` not applied to context windows | CDP fullscreen |
| 5 | Second connect would throw `EADDRINUSE` | Per-connection RTP socket bind | Bind once, fan out |
| 6 | `POST /browser/connect` → 404 | Stale compose backend container owned port 4000 | Stopped it; `pnpm dev` |
| 7 | `RBI_RTP_HOST=host.docker.internalRBI_AUDIO_ENABLED=0` | `.env` had no trailing newline | Split into two lines |

Benign log noise: `xkbcomp` keysym warnings, PulseAudio D-Bus errors (no bus in the container),
`More than 1000 frames duplicated` (static screen), `not enough frames to estimate rate`.

---

## 7. Configuration reference

| Variable | Default | Effect |
|---|---|---|
| `RBI_BROWSER_WS_ENDPOINT` (backend) | `ws://127.0.0.1:5400/rbi` | Where the engine connects |
| `RBI_RTP_HOST` | `backend` in compose, `host.docker.internal` in `.env` | ffmpeg's RTP target |
| `RBI_AUDIO_ENABLED` | `1` in image, **`0` in `.env`** | Audio track; `1` costs ~255ms video latency |
| `RBI_FRAMERATE` | 60 | Capture rate; keyframe interval follows it |
| `RBI_SCREEN` | 1280x720 | Must match `REMOTE_VIEWPORT` in the frontend |
| `RBI_CPU_USED` | 6 | libvpx speed/quality trade |
| `RBI_VIDEO_BITRATE` / `RBI_AUDIO_BITRATE` | 2M / 128k | Encoder caps |
| `RBI_BROWSER_HOST` / `RBI_BROWSER_PORT` / `RBI_BROWSER_WS_PATH` | `0.0.0.0` / 5400 / `/rbi` | Browser server binding |

---

## 8. How things were verified

```sh
# who owns the ports / is the route registered
lsof -nP -iTCP:4000 -sTCP:LISTEN
curl -o /dev/null -w "%{http_code}" -X POST localhost:4000/api/v1/browser/connect -d '{}'

# worker internals
docker compose logs rbi-worker
docker compose exec rbi-worker printenv RBI_AUDIO_ENABLED RBI_RTP_HOST RBI_SCREEN
docker compose exec rbi-worker sh -c "ps -eo args | grep ffmpeg"
docker compose exec rbi-worker pactl list sinks
docker stats --no-stream cloud-vault-backend-rbi-worker-1

# end-to-end from the host (Node scripts)
chromium.connect("ws://127.0.0.1:5400/rbi")  → version, context, CDP input
dgram sockets on 5000/5002                   → RTP packet counts
page.evaluate(innerWidth/innerHeight)        → window geometry before/after fullscreen

# client truth
chrome://webrtc-internals → inbound-rtp (kind=video)
```

Static gates: `npx tsc --noEmit`, `npx eslint`, `npx biome check`, `prettier --write` — clean on
every changed file (the only remaining `tsc` errors are pre-existing ones in the untouched
`working-example/index.ts`).

---

## 9. Verified vs not

**Verified by measurement:** Playwright connect from the host; CDP mouse/key dispatch; RTP
arrival on 5000/5002; container→host hop; window geometry before/after fullscreen; PulseAudio
latency; the three client-side stat sets; ffmpeg process flags in the running container; route
probes 404 → 401; type/lint gates.

**Not verified:** Mode B end-to-end (containerised backend + ICE); 60fps client-side frame
delivery; two concurrent viewers; anything beyond loopback networking; whether the ~300ms A/V
offset is a real audio delay or an artefact of werift's RTCP sender-report timing.

---

## 10. Open items

1. **Audio is off.** To bring it back cheaply: give audio and video different msids so Chrome
   stops treating them as a sync group, then recombine client-side — needs a check that the
   offset is an artefact, since the risk is genuine lip-sync drift. The thorough fix is werift's
   RTCP sender-report timing. Otherwise audio costs ~255ms.
2. **One browser, shared by everyone.** `getRemoteBrowser` caches a single context/page per
   process, so two users would drive the same window. Per-session containers (`dockerode` is
   already a dependency, unused) is the real design.
3. **Non-local deployment** needs an ICE port range, advertised host addresses, and probably TURN.
4. **Coupled settings:** `RBI_SCREEN` ↔ `REMOTE_VIEWPORT`; `chromium.connect` requires backend
   and image to run the same Playwright version (`PLAYWRIGHT_VERSION` build arg).
5. **60fps needs a client-side reading** — check `framesPerSecond` ≈ 60 and `framesDropped`; if
   the encoder can't keep up, raise `RBI_CPU_USED` or drop back to 30.
6. **Orphan containers** `cloud-vault-backend-rbi-1` and `cloud-vault-backend-dockerproxy-1`
   from an earlier compose config are still running in this project.

---

## 11. Addendum — mediasoup rewrite (2026-09-06, later the same day)

Sections 1-10 describe the werift architecture. It was replaced because of the
finding in section 3: the audio track cost ~255ms of video latency, and the cause
was the absence of a trustworthy RTCP sender-report timeline, not audio itself.

### What changed

| Before | After |
|---|---|
| Backend held the WebRTC peer (werift) | Worker container holds it (mediasoup) |
| FFmpeg → raw UDP sockets in the backend | FFmpeg → mediasoup `PlainTransport` (`comedia`, `rtcpMux: false`) |
| Browser server on :5400, backend drove CDP remotely | One process in the container owns Chromium, FFmpeg and mediasoup |
| Frontend spoke raw `RTCPeerConnection` + DataChannel | Frontend uses `mediasoup-client` + a `/input` WebSocket |
| Audio disabled to protect latency | Audio back on — sync is the router's job now |

New/changed code: `src/services/rbi-engine/mediasoup-worker/` (the worker app),
`src/services/rbi-engine/worker-client.ts`, `src/api/v1/browser/*` (now an
authenticated proxy), `docker/rbi-worker/*`, and the frontend browser app's
`lib/apis.ts`, `lib/rbi-session.ts`, tab components and store.

Deleted: the werift engine (`rbi-engine/index.ts`, `browser-session.ts`,
`media-receiver.ts`, `input-events.ts`). `werift` is now an unused dependency.

### The detail that decides whether this works

`PlainTransport` with `rtcpMux: false` allocates RTP and RTCP on **non-consecutive**
ports (observed: rtp=40077, rtcp=40016). FFmpeg defaults RTCP to `rtp_port + 1`, so
the URL must pass `?rtcpport=` from `transport.rtcpTuple.localPort`. Get this wrong
and the sender reports are lost — which is precisely the failure this rewrite exists
to fix.

### Verified — measured in the browser app, audio enabled

| Stat | werift + audio | werift, audio off | **mediasoup + audio** |
|---|---|---|---|
| jitterBufferDelay | 278.8ms | 24.2ms | **39.8ms** |
| jitterBufferTargetDelay | 315.0ms | 29.8ms | **49.1ms** |
| jitterBufferMinimumDelay | 37.0ms | 29.8ms | 49.1ms |
| totalProcessingDelay | 282.1ms | 26.8ms | **42.5ms** |
| minPlayoutDelay | 0.329 s | 0 | **0** |
| interFrameDelayStDev | 8.63ms | 6.45ms | **5.84ms** |
| qpSum/framesDecoded | 5.1 | 5.5 | 4.93 |
| Bitrate | 2.86 Mbps | 1.48 Mbps | 1.23 Mbps |
| Audio | yes | **no** | **yes** |

Also 0 framesDropped, 0 freezes, 0 packetsLost, 0 nack/pli, decode 2.6ms, and an
`rtxSsrc` present (mediasoup negotiates RTX, so lost packets are retransmitted
rather than becoming freezes).

Target delay now equals the minimum and `minPlayoutDelay` is 0: nothing is
imposing a floor. The cost of correct A/V sync is ~10ms over the audio-free
werift best, versus the ~255ms it cost before. End-to-end ≈ 70-90ms with audio.


---

## 12. Addendum — the 1.4s latency hunt (same day, after the mediasoup switch)

The mediasoup rewrite fixed the jitter buffer but the stream still felt laggy and
audio was distorted. Measured with a Playwright harness that drives the remote page
over the input WebSocket and samples the decoded `<video>` pixel by pixel.

### Bisect

| Measurement | Result | Conclusion |
|---|---|---|
| Keypress → X framebuffer (inside container) | **7ms** | Input path and Chromium are fine |
| x11grab throughput, and with x264 | **1.00x, 30fps** | FFmpeg is not overloaded |
| Packet arrival → display (`requestVideoFrameCallback`) | **23-52ms** | Client rendering is fine |
| mediasoup transport stats | `availableOutgoingBitrate` 2.8 Mbps, 0 loss, score 10 | Not pacer starvation |
| Same encode → host over raw RTP, no mediasoup | **90ms** | Not the encoder, not mediasoup |
| **One FFmpeg, audio input disabled** | **64ms** vs 1397ms with audio | **The audio input was the cause** |

### Cause

FFmpeg reads multiple inputs in timestamp order. PulseAudio capture timestamps lag,
so a single process feeding both x11grab and pulse stalls the *video* pipeline by
~1.33 seconds. Splitting into two processes — one per medium — removes the coupling
entirely.

An `-af aresample=async=1:first_pts=0` filter made it worse by placing audio on a
different timeline; `first_pts=0` was dropped.

### Result

| | Before | After |
|---|---|---|
| Key → pixel | 1447ms | **96ms** |
| Video jitter buffer | 33ms | 7.9ms |
| Audio jitter buffer | 95ms | 30ms |
| Audio concealment events (5s) | 16 | **0** |
| Codec | VP8 (libvpx, 166% CPU) | H.264 (x264 ultrafast/zerolatency, ~67% CPU) |

### A wrong turn worth recording

The obvious-sounding diagnosis — mediasoup's pacer throttling because
`initialAvailableOutgoingBitrate` defaults to 600kbps — was not the cause here. That
option had been set to 3,000,000 since the first version of the worker, the live
transport reported 2.8 Mbps available with zero loss, and toggling only FFmpeg's
audio input moved latency from 1397ms to 64ms with the mediasoup configuration
untouched. Measure the bisect before changing transport settings.
