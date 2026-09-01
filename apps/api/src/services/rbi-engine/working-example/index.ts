import express from "express";
import { chromium } from "playwright";
import { RTCPeerConnection, MediaStreamTrack, RtpPacket } from "werift";
import { createSocket } from "dgram";
import { spawn } from "child_process";

const app = express();
app.use(express.json());

app.use(express.static("public"));

const RESOLUTION = "1280x720";
const VIDEO_RTP_PORT = 5000;

let browser, page, cdpSession;

// 1. Initialize Playwright and CDP
async function initBrowser() {
  browser = await chromium.launch({
    headless: false, // Must be false to render on Mac
    args: [
      "--start-fullscreen", // Fullscreen aligns Mac screen coords with CDP coords
      "--disable-infobars",
      "--hide-scrollbars",
    ],
  });

  // Create context matching standard 720p HD
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });

  page = await context.newPage();
  await page.goto("https://news.ycombinator.com");

  // Create a raw CDP session for sub-10ms input injection
  cdpSession = await context.newCDPSession(page);
  console.log("Browser and CDP session initialized.");
}

const AUDIO_RTP_PORT = 5002;

function startFFmpeg() {
  const ffmpegArgs = [
    "-f",
    "avfoundation",
    "-capture_cursor",
    "1",
    "-r",
    "30",
    // '1' is your screen, 'BlackHole 2ch' is the audio device we just installed
    "-i",
    "1:BlackHole 2ch",

    // Map video stream (0:v) to port 5000
    "-map",
    "0:v",
    "-s",
    RESOLUTION,
    "-c:v",
    "libvpx",
    "-b:v",
    "2M",
    "-g",
    "30",
    "-deadline",
    "realtime",
    "-cpu-used",
    "4",
    "-f",
    "rtp",
    "-payload_type",
    "96",
    `rtp://127.0.0.1:${VIDEO_RTP_PORT}`,

    // Map audio stream (0:a) to port 5002
    "-map",
    "0:a",
    "-c:a",
    "libopus",
    "-b:a",
    "128k",
    "-f",
    "rtp",
    "-payload_type",
    "97",
    `rtp://127.0.0.1:${AUDIO_RTP_PORT}`,
  ];

  const ffmpeg = spawn("ffmpeg", ffmpegArgs);
  ffmpeg.stderr.on("data", (data) => {
    // console.log(`FFmpeg: ${data}`); // Uncomment if you get AVFoundation errors
  });
  console.log("FFmpeg AVFoundation video+audio capture started.");
}

// 3. WebRTC Signaling Endpoint
app.post("/connect", async (req, res) => {
  const { sdp } = req.body;

  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });

  // Add BOTH Video and Audio tracks
  const videoTrack = new MediaStreamTrack({ kind: "video" });
  const audioTrack = new MediaStreamTrack({ kind: "audio" });
  pc.addTrack(videoTrack);
  pc.addTrack(audioTrack);

  const videoSocket = createSocket("udp4");
  videoSocket.on("message", (msg) => {
    videoTrack.writeRtp(RtpPacket.deSerialize(msg));
  });
  videoSocket.bind(VIDEO_RTP_PORT);

  // UDP Listener for Audio RTP
  const audioSocket = createSocket("udp4");
  audioSocket.on("message", (msg) => {
    audioTrack.writeRtp(RtpPacket.deSerialize(msg));
  });
  audioSocket.bind(AUDIO_RTP_PORT);

  // ... (Keep your existing pc.ondatachannel input code here) ...

  // Setup DataChannel for Input Events (Keep this exactly as you had it)
  pc.ondatachannel = (event) => {
    const dc = event.channel;
    dc.onmessage = async (msg) => {
      if (!cdpSession) return;
      try {
        const action = JSON.parse(msg.data);
        // ... your existing CDP injection logic ...
      } catch (err) {}
    };
  };

  await pc.setRemoteDescription(sdp);
  const answer = await pc.setLocalDescription();
  res.json({ sdp: answer });
});

(async () => {
  await initBrowser();
  startFFmpeg();
  app.listen(3000, () => console.log("Mac RBI Worker listening on :3000"));
})();
