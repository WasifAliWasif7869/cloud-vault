# RBI worker — mediasoup rewrite

Replaces the werift + raw-UDP path. Everything runs in one process inside the
container: mediasoup ingests FFmpeg's RTP/RTCP over `PlainTransport` and serves the
browser over `WebRtcTransport`.

```
Xvfb :99 ─┬─ Chromium (Playwright, kiosk) ── CDP ◀── WebSocket /input ◀── client
          └─ FFmpeg ── RTP+RTCP ─▶ PlainTransport ─▶ Router ─▶ WebRtcTransport ─▶ client
```

## Why this fixes the 300ms buffer

FFmpeg sent RTP to two unrelated UDP sockets before, and werift forwarded packets
without a coherent RTCP sender-report timeline. Chrome could not trust the A/V
relationship, so it padded the **video** jitter buffer by ~300ms (measured: 279ms
held versus a 37ms requirement). Mediasoup terminates RTCP on `PlainTransport`
(`rtcpMux: false`, so FFmpeg's SRs land on the RTCP port) and regenerates correct
sender reports towards the browser. `playoutDelayHint = 0` on the client then holds
the buffer at its floor instead of fighting a sync-imposed minimum.

## Running

Requires ffmpeg, Xvfb on `:99`, a PulseAudio source, and Chromium (the Playwright
image has it).

```sh
npm install
DISPLAY=:99 npm start          # http://localhost:3000
```

### In Docker

Add to the worker image and publish mediasoup's ICE ports:

```dockerfile
ENV MEDIASOUP_ANNOUNCED_IP=127.0.0.1 \
    MEDIASOUP_MIN_PORT=40000 \
    MEDIASOUP_MAX_PORT=40100
EXPOSE 3000
```

```yaml
ports:
  - "127.0.0.1:3000:3000"
  - "127.0.0.1:40000-40100:40000-40100/udp"
```

`MEDIASOUP_ANNOUNCED_IP` must be an address the *client* can reach — `127.0.0.1`
when the browser is on the Docker host, the LAN/public IP otherwise. ICE fails
silently if this is wrong.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/router-capabilities` | `router.rtpCapabilities` |
| POST | `/create-transport` | WebRtcTransport → id, ICE params/candidates, DTLS params |
| POST | `/connect-transport` | `transport.connect({ dtlsParameters })` |
| POST | `/consume` | Consumers for both producers (created paused) |
| POST | `/resume` | Resumes one consumer after the client transport is up |
| WS | `/input` | Mouse, wheel, keys, `navigate`, `newTab`, `switchTab`, `closeTab` |

## Configuration

| Variable | Default | Notes |
|---|---|---|
| `PORT` | 3000 | HTTP + WebSocket |
| `DISPLAY` | `:99` | ffmpeg grabs `${DISPLAY}.0` |
| `RBI_WIDTH` / `RBI_HEIGHT` | 1280 / 720 | Must match `REMOTE_WIDTH/HEIGHT` in `client.js` |
| `RBI_FRAMERATE` | 30 | Keyframe interval follows it |
| `RBI_CPU_USED` | 6 | libvpx speed/quality trade |
| `RBI_VIDEO_BITRATE` / `RBI_AUDIO_BITRATE` | 2M / 128k | |
| `RBI_AUDIO_SOURCE` | `default` | PulseAudio source; use `<sink>.monitor` for a null sink |
| `MEDIASOUP_ANNOUNCED_IP` | 127.0.0.1 | Address handed to the client in ICE candidates |
| `MEDIASOUP_MIN_PORT` / `MAX_PORT` | 40000 / 40100 | Publish this UDP range |
