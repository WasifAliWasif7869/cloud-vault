# RBI worker

Runs the isolated browser stack that `src/services/rbi-engine` streams to the client:

- **Xvfb** — a headless 1280x720 X display (`:99`)
- **PulseAudio** — a null sink whose monitor is the audio source
- **Chromium** — launched by a Playwright browser server on `:5400` (bound to `0.0.0.0` so the
  published port reaches it)
- **ffmpeg** — captures the display with `x11grab` plus the sink monitor, and pushes
  VP8/Opus RTP to the backend on `5000`/`5002`

The backend never launches a browser itself: it connects to the server over
`RBI_BROWSER_WS_ENDPOINT` and binds the two RTP ports.

## Running

Everything in compose:

```sh
docker compose up --build
```

Backend on the host (`pnpm dev`) with only the worker in Docker — put this in `.env`
so ffmpeg pushes RTP back to the host instead of the `backend` service:

```sh
RBI_RTP_HOST=host.docker.internal
```

```sh
docker compose up --build rbi-worker
```

## Latency knobs

- `RBI_FRAMERATE` (default 60) halves the capture sampling wait versus 30fps at roughly
  double the encode cost. Keyframe interval follows it, so it stays one per second.
- `RBI_AUDIO_ENABLED=0` is what keeps video latency low. Measured with Chrome: enabling
  audio makes Chrome pad the **video** jitter buffer to hold A/V sync — 279ms of buffer
  with audio versus 24ms without, on an otherwise identical pipeline.

- `RBI_CPU_USED` (default 6) trades encode quality for encode speed — lower it toward 4
  for sharper text, raise it toward 8 if frame delivery is uneven.
- `-lag-in-frames 0` keeps libvpx from holding frames back for lookahead.
- The client sets `jitterBufferTarget = 0` on its receivers; without that, Chrome buffers
  ~190ms regardless of how fast this pipeline is.

## Notes

- `chromium.connect()` requires the backend and the image to run the **same** Playwright
  version. Bumping `playwright` in `package.json` means rebuilding with a matching
  `PLAYWRIGHT_VERSION` build arg.
- `RBI_SCREEN` is the contract for pointer coordinates: the client scales clicks to the
  same size (`REMOTE_VIEWPORT` in the frontend browser app). Change both together.
- The backend creates its context with `viewport: null` and puts the window into CDP
  `windowState: "fullscreen"`, which drops the toolbar so input coordinates line up with
  the captured pixels. Without it the content area sits ~87px below the screen origin and
  every click lands short.
