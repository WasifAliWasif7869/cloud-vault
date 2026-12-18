# Remote Browser Isolation — how it works

A real Chromium runs inside a container, its screen and sound are captured by FFmpeg,
mediasoup forwards them to the user's browser over WebRTC, and the user's mouse and
keyboard travel back over a WebSocket into Chrome DevTools Protocol. Every user gets
their own browser, on their own X display, with their own profile and audio sink.

Measured on an 8-core Apple Silicon laptop at 1920x1080 60fps: **65–96ms** from keypress
to the pixel changing on screen, zero dropped frames, zero audio concealment.

---

## 1. The shape of it

```
┌── USER'S BROWSER ─────────────┐   ┌── BACKEND :4000 ──┐   ┌── WORKER CONTAINER :4200 ──────┐
│ features/…/browser            │   │ api/v1/browser    │   │  server.ts                     │
│  ├ mediasoup-client           │──▶│  authMiddleware   │──▶│   ├ session-manager  (per user)│
│  ├ <video> + local cursor     │   │  + shared secret  │   │   ├ session ─┬ Display :100+   │
│  └ WebSocket → input          │   │  + owner scoping  │   │   │          ├ Chromium        │
│         ▲            │        │   └───────────────────┘   │   │          ├ FFmpeg ×2       │
│         │            ▼        │                           │   │          └ mediasoup       │
│    media│      input│         │                           │   └ input WebSocket → CDP      │
└─────────┼───────────┼─────────┘                           └────────┼──────────┬────────────┘
          │           └──────────── ws://…/input?token= ─────────────┘          │
          └──────────── WebRTC (UDP/TCP, the container's media-port slice) ───────┘
```

Signalling goes through the backend so it can authenticate. Media and input go straight
to the worker, so neither is proxied through Node on the hot path.

---

## 2. A session

`src/services/rbi-engine/mediasoup-worker/src/session.ts` owns everything one user has:

```js
export class Session {
  constructor({ index, ownerId }) {
    this.id = randomUUID();
    this.ownerId = ownerId;
    this.display = new Display({
      number: config.screen.baseDisplay + index,   // :100, :101, :102 …
      width: config.screen.width,
      height: config.screen.height,
      index,                                       // audio sink rbi_0, rbi_1 …
    });
    …
  }
}
```

`start()` builds the stack in order: X display and audio sink, then Chromium, then the
mediasoup ingest transports, then FFmpeg pointed at the ports mediasoup just allocated.

### Isolation

| Resource   | Per session                        | Where                                                             |
| ---------- | ---------------------------------- | ----------------------------------------------------------------- |
| X display  | `:100`, `:101`, …                  | `display.ts` — one `Xvfb` process each                            |
| Audio sink | `rbi_0`, `rbi_1`, …                | `pactl load-module module-null-sink`                              |
| Chromium   | Own process, own persistent profile | `browser.ts`, launched with `DISPLAY` and `PULSE_SINK` in its env |
| Capture    | Two FFmpeg processes               | `ffmpeg.ts`                                                       |
| Media      | Two PlainTransports, two Producers | `session.ts`                                                      |

Sessions share only the mediasoup router, which forwards packets and keeps no
cross-session state. Two users cannot see each other's screen, cookies, or sound.

```js
// launchPersistentContext, not launch + newContext: the user data dir is what makes
// cookies, logins and local storage outlive the container.
this.context = await chromium.launchPersistentContext(this.userDataDir, {
  headless: false,
  channel: config.browser.channel, // branded Chrome; Google refuses sign-in on Chromium
  viewport: null, // keeps Playwright from emulating a size on top of the real window,
  env: { ...process.env, DISPLAY: this.display, PULSE_SINK: this.sink },
  args: [`--window-size=${config.screen.width},${config.screen.height}`, "--no-sandbox", …],
});
// so CDP input coordinates match captured pixels one to one.
```

### Lifecycle

`session-manager.ts` keys sessions by owner, caps how many can exist, and reaps the idle:

```js
async create(ownerId) {
  const existing = this.byOwner.get(ownerId);
  if (existing) { … return session; }          // reconnect lands on the same tabs
  const index = this.#nextIndex();
  if (index === null) { error.statusCode = 503; throw error; }   // RBI_MAX_SESSIONS
  …
}
```

A session with no WebSocket attached for `RBI_SESSION_IDLE_MS` (default 5 minutes) is
closed and its display number returned to the pool.

---

## 3. Capture

Two FFmpeg processes, and this is not a style choice:

> With both inputs in one process FFmpeg reads them in timestamp order, and PulseAudio's
> lagging capture timestamps stall the video pipeline. Measured: **1397ms** of key-to-pixel
> latency with one process versus **65ms** with two.

```js
"-f", "x11grab",
"-draw_mouse", "0",              // the client paints its own cursor
"-framerate", String(config.screen.framerate),
"-i", `${this.display}.0`,
"-c:v", "libx264",
"-preset", "ultrafast",
"-tune", "zerolatency",          // no lookahead, no B-frames
"-g", "120",                     // long GOP; mediasoup asks for keyframes via PLI
"-x264-params", "repeat-headers=1",   // SPS/PPS in-band so late joiners decode
"-muxdelay", "0", "-muxpreload", "0", // FFmpeg's muxer preloads 0.5s by default
```

Audio is separate, with a 20ms fragment size matching the Opus frame:

```js
"-f", "pulse",
"-fragment_size", "3840",        // 20ms — capture granularity stops feeding jitter
"-i", `${this.sink}.monitor`,
"-c:a", "libopus", "-application", "lowdelay", "-af", "aresample=async=1",
```

---

## 4. Media transport

FFmpeg sends RTP into `PlainTransport`s inside the container; mediasoup re-sends over
WebRTC to the user:

```js
const transport = await getRouter().createPlainTransport({
  listenInfo: { protocol: "udp", ip: "127.0.0.1" },
  rtcpMux: false, // RTCP on its own port: these are the sender reports that
  comedia: true, // keep audio and video in sync
});
```

`rtcpMux: false` matters. An earlier implementation on werift had no RTCP sender-report
timing, so Chrome could not trust A/V sync and padded the **video** jitter buffer by
~300ms. mediasoup's sender reports removed that: the buffer now sits at its own minimum.

Client-facing ports are assigned explicitly so compose can publish one known range:

```js
this.clientPort = allocateClientPort(); // 40000-40049
const transport = await getRouter().createWebRtcTransport({
  listenInfos: [
    {
      protocol: "udp",
      ip: "0.0.0.0",
      announcedAddress: config.rtc.announcedIp,
      port: this.clientPort,
    },
    {
      protocol: "tcp",
      ip: "0.0.0.0",
      announcedAddress: config.rtc.announcedIp,
      port: this.clientPort,
    },
  ],
  initialAvailableOutgoingBitrate: 10_000_000,
});
```

Consumers are created paused and resumed by the client, which is what makes the first
frame a keyframe instead of mid-GOP garbage.

On the client, one line does most of the latency work:

```ts
receiver.jitterBufferTarget = 0; // Chrome otherwise buffers ~200ms for smoothness
receiver.playoutDelayHint = 0; // legacy name, older Chrome
```

---

## 5. Input, and the cursor

Mouse, keys, navigation and tab commands go over the input WebSocket into CDP (or, with
`RBI_NATIVE_UI`, an XTEST helper so Chrome's own UI works). Keys use
Playwright's keyboard (it owns the `code → virtual key` table) and fall back to raw CDP
for names it does not know.

The remote cursor is **not** drawn into the video (`-draw_mouse 0`). Instead the worker
samples what cursor the page wants and tells the client, which paints it locally:

```js
const { result } = await tab.cdp.send("Runtime.evaluate", {
  expression: `(() => {
    const el = document.elementFromPoint(${this.pointer.x}, ${this.pointer.y});
    return el ? getComputedStyle(el).cursor : "default";
  })()`,
  returnByValue: true,
});
```

```tsx
<video style={{ cursor }} … />
```

The pointer therefore moves with zero lag and still becomes a hand over links and an
I-beam over text.

Pointer coordinates are scaled to whatever geometry the worker reports, so changing
`RBI_WIDTH`/`RBI_HEIGHT` needs no client change:

```ts
const x = Math.round(
  ((clientX - rect.left - offsetX) * screen.width) / renderWidth,
);
```

Keyboard events only travel while the remote screen has focus, so typing in the address
bar stays local.

---

## 6. Security

The worker drives a real browser, so anything that can reach it can browse as the user.
WebSockets are not subject to CORS — "it only listens on localhost" is not protection,
because any page the user visits can reach localhost.

| Control                                        | Implementation                                                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Shared secret on every HTTP route but`/health` | `routes.ts` `requireSecret`; the worker exits if `RBI_WORKER_SECRET` is unset                                      |
| Sessions scoped to their owner                 | Backend sends`X-RBI-Owner`; `getOwned()` refuses another user's session id                                         |
| Per-session input token                        | `/sessions/:id/transport` mints it; the backend appends it to the WebSocket URL                                    |
| Origin allowlist on WebSocket upgrade          | `RBI_ALLOWED_ORIGINS`                                                                                              |
| No CORS headers                                | The browser never calls the worker over HTTP                                                                       |
| Navigation filter                              | `url-guard.ts`: http/https only, hostname resolved and rejected on loopback, RFC1918, link-local, CGNAT, multicast |

```js
verifyClient: ({ origin, req }, done) => {
  if (origin && !config.allowedOrigins.includes(origin)) return done(false, 403, "Forbidden origin");
  const token = new URL(req.url, "http://localhost").searchParams.get("token");
  if (!token || !sessionManager.findByToken(token)) return done(false, 401, "Unauthorized");
  done(true);
},
```

**Known gap:** the address filter resolves each hostname once, which raises the bar but
does not defeat DNS rebinding. Putting the worker on a network that cannot reach Mongo,
Redis or the backend is the durable control and is not yet done.

---

## 7. Lifecycle — one container per user

There is no long-running shared worker. When a user starts a session the backend
launches a **dedicated worker container for that user** (`container-manager.ts`, via the
Docker socket), waits for its `/health`, and routes only that user's traffic to it. A
separate container per user means a separate filesystem, process tree and network
namespace: one user's browsing — or malware they open — cannot see or touch another's.
It is torn down after `RBI_IDLE_TIMEOUT_MS` (default 5 min) with no client connected; a
reconnect inside that window reuses the same container and lands back on the same tabs.

Each container takes one host **slot**: a signalling port and a small media-port slice,
published so the browser can reach media and the input socket. `RBI_MAX_CONTAINERS`
(default 4) caps concurrency and the API returns **503** past it. Roughly **1.5 CPU
cores per container** at 1080p60; lower `RBI_FRAMERATE` or the resolution to fit more.

> The backend controls the Docker daemon through the mounted socket, which is
> root-equivalent on the host. All of that access lives in `container-manager.ts`.

### The profile volume

The container is disposable; the browsing profile is not. Each user gets a **named Docker
volume** created before their first container starts and mounted at `/profile`:

```js
await docker.createVolume({ Name: `cloudvault-rbi-profile-${userId}`, Labels: { … } });
HostConfig: { Binds: [`cloudvault-rbi-profile-${userId}:/profile`], AutoRemove: true, … }
```

`AutoRemove` deletes the container and its anonymous volumes on exit — **named volumes
survive**, which is the whole point. The worker then hands Chromium
`/profile/<ownerId>/chromium` as its user data dir, so cookies, `localStorage`,
IndexedDB, site permissions and Google sign-in all live on that volume and come back on
the next session, on a new container, days later.

Three details make it actually work:

| Problem                                                                                                     | Fix                                                                                                 |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Google rejects sign-in on unbranded Chromium ("this browser may not be secure")                             | Real Chrome (`RBI_BROWSER_CHANNEL=chrome`, installed in the image) plus`--disable-blink-features=AutomationControlled`; falls back to bundled Chromium with a warning if the channel is missing |
| A container killed mid-flight leaves`SingletonLock` behind and the next launch refuses the profile          | `browser.ts` deletes the singleton files before launching — one container per user means no real contender |
| A fresh volume mounted over a root-owned path is unwritable by`pwuser`                                      | The image creates`/profile` owned by `pwuser`, and Docker copies that ownership into the empty volume |

Open tabs are persisted separately, in `/profile/<ownerId>/tabs.json` (debounced on every
tab change, flushed on shutdown) and reopened at next start — Chromium's own session
restore does not survive being relaunched under a fresh container. `RBI_MAX_RESTORED_TABS`
(default 8) caps it, and every restored URL goes back through `url-guard.ts`.

Teardown is what commits it all to disk: `docker stop` gets a **20 second** grace period,
which SIGTERM carries to `server.ts` → `destroyAll()` → `context.close()`, a clean
Chromium exit. Cookies encrypted for the keyring survive because Playwright already passes
`--password-store=basic`, so the encryption key is not regenerated per container.

**Not done yet:** nothing ever deletes a profile volume, so they accumulate one per user
and grow with cache. A "clear browsing data" endpoint (`docker volume rm` on the
`cloudvault.rbi.profile` label) and a size cap are the obvious next steps.

---

## 8. Files

| Path                                                         | Role                                                |
| ------------------------------------------------------------ | --------------------------------------------------- |
| `src/services/rbi-engine/mediasoup-worker/server.ts`         | Entry point: mediasoup, routes, WebSocket, shutdown |
| `…/src/session.ts`                                           | One user's display, browser, capture and media      |
| `…/src/session-manager.ts`                                   | Ownership, limits, idle reaping                     |
| `…/src/browser.ts`                                           | Chromium, tabs, CDP input, cursor sampling          |
| `…/src/ffmpeg.ts`                                            | The two capture processes                           |
| `…/src/display.ts`                                           | Xvfb and the PulseAudio sink                        |
| `…/src/url-guard.ts`                                         | Navigation filter                                   |
| `…/Dockerfile`, `…/entrypoint.sh`                            | Container image and entrypoint                      |
| `src/api/v1/browser/`                                        | Authenticated signalling proxy                      |
| `src/services/rbi-engine/container-manager.ts`               | Per-user container lifecycle (the only Docker caller) |
| `src/services/rbi-engine/worker-client.ts`                   | Secret and owner headers                            |
| `apps/web/features/shared/applications/browser/`             | The client app                                      |
