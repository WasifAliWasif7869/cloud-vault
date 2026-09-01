const video = document.getElementById("stream");
const connectBtn = document.getElementById("connectBtn");
const navBtn = document.getElementById("navBtn");
const urlInput = document.getElementById("url");

// Match the resolution set in your Node.js server
const TARGET_WIDTH = 1280;
const TARGET_HEIGHT = 720;

let dc; // WebRTC DataChannel

async function connect() {
  connectBtn.disabled = true;
  connectBtn.innerText = "Connecting...";

  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });

  // 1. Receive Media Track
  pc.ontrack = (event) => {
    if (video.srcObject !== event.streams[0]) {
      video.srcObject = event.streams[0];
      connectBtn.innerText = "Connected";
    }
  };

  // 2. We must explicitly tell Werift we want to receive video,
  // otherwise our local Offer won't include video capabilities.
  pc.addTransceiver("video", { direction: "recvonly" });
  pc.addTransceiver("audio", { direction: "recvonly" });

  // 3. Create DataChannel for input injection
  dc = pc.createDataChannel("input");

  // 4. Negotiate Connection
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);

  const res = await fetch("/connect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sdp: pc.localDescription }),
  });

  const { sdp } = await res.json();
  await pc.setRemoteDescription(sdp);
}

// Helper to scale mouse coordinates from the UI video size to the 1280x720 worker
function getScaledCoords(e) {
  const rect = video.getBoundingClientRect();

  // Calculate the actual size of the video frame inside the video element (accounting for letterboxing)
  const videoRatio = TARGET_WIDTH / TARGET_HEIGHT;
  const elementRatio = rect.width / rect.height;

  let renderWidth = rect.width;
  let renderHeight = rect.height;
  let offsetX = 0;
  let offsetY = 0;

  // Adjust for object-fit: contain letterboxing
  if (elementRatio > videoRatio) {
    renderWidth = rect.height * videoRatio;
    offsetX = (rect.width - renderWidth) / 2;
  } else {
    renderHeight = rect.width / videoRatio;
    offsetY = (rect.height - renderHeight) / 2;
  }

  const scaleX = TARGET_WIDTH / renderWidth;
  const scaleY = TARGET_HEIGHT / renderHeight;

  return {
    x: Math.round((e.clientX - rect.left - offsetX) * scaleX),
    y: Math.round((e.clientY - rect.top - offsetY) * scaleY),
  };
}

// --- Event Listeners ---

connectBtn.onclick = connect;

navBtn.onclick = () => {
  if (dc?.readyState === "open" && urlInput.value) {
    let targetUrl = urlInput.value;
    if (!targetUrl.startsWith("http")) targetUrl = "https://" + targetUrl;
    dc.send(JSON.stringify({ type: "navigate", url: targetUrl }));
  }
};

// Mouse Movement
video.addEventListener("mousemove", (e) => {
  if (dc?.readyState !== "open") return;
  const { x, y } = getScaledCoords(e);

  // Ensure we don't send coordinates outside the video frame boundaries
  if (x >= 0 && x <= TARGET_WIDTH && y >= 0 && y <= TARGET_HEIGHT) {
    dc.send(JSON.stringify({ type: "mouseMove", x, y }));
  }
});

// Mouse Clicks
video.addEventListener("mousedown", (e) => {
  if (dc?.readyState !== "open") return;
  const { x, y } = getScaledCoords(e);
  dc.send(
    JSON.stringify({
      type: "mouseClick",
      down: true,
      button: e.button === 2 ? "right" : "left",
      x,
      y,
    }),
  );
});

video.addEventListener("mouseup", (e) => {
  if (dc?.readyState !== "open") return;
  const { x, y } = getScaledCoords(e);
  dc.send(
    JSON.stringify({
      type: "mouseClick",
      down: false,
      button: e.button === 2 ? "right" : "left",
      x,
      y,
    }),
  );
});

// Prevent browser context menu on right click inside the video
video.addEventListener("contextmenu", (e) => e.preventDefault());

// Keyboard Input
window.addEventListener(
  "keydown",
  (e) => {
    if (dc?.readyState !== "open") return;

    // Ignore navigation keys if typing in the URL bar
    if (document.activeElement === urlInput && e.key !== "Enter") return;

    if (document.activeElement === urlInput && e.key === "Enter") {
      navBtn.click();
      return;
    }

    // Stop browser shortcuts from triggering locally (like Ctrl+T)
    e.preventDefault();
    dc.send(
      JSON.stringify({
        type: "keyEvent",
        down: true,
        keyCode: e.keyCode,
        key: e.key,
      }),
    );
  },
  { passive: false },
);

window.addEventListener(
  "keyup",
  (e) => {
    if (dc?.readyState !== "open") return;
    if (document.activeElement === urlInput) return;

    e.preventDefault();
    dc.send(
      JSON.stringify({
        type: "keyEvent",
        down: false,
        keyCode: e.keyCode,
        key: e.key,
      }),
    );
  },
  { passive: false },
);
