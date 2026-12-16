const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#17141f">
<title>Offline | CloudVault</title>
<style>
  html, body { height: 100%; margin: 0; }
  body { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; background: #17141f; color: #dad6dd; font-family: "Ubuntu Sans", system-ui, sans-serif; text-align: center; padding: 24px; box-sizing: border-box; }
  h1 { margin: 0; font-size: 20px; font-weight: 600; color: #ffffff; }
  p { margin: 0; max-width: 320px; font-size: 14px; line-height: 1.5; color: #a39fa9; }
  button { margin-top: 8px; padding: 8px 16px; border: 0; border-radius: 8px; background: #e95420; color: #2c001e; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
  button:focus-visible { outline: 2px solid #ff7e52; outline-offset: 2px; }
</style>
</head>
<body>
<svg aria-hidden="true" width="72" height="72" viewBox="0 0 256 256"><rect width="256" height="256" rx="60" fill="#77216f"/><path d="M 112 124 L 112 94 L 80 94 L 128 46 L 176 94 L 144 94 L 144 124 Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><rect x="56" y="144" width="144" height="52" rx="20" fill="none" stroke="#fff" stroke-width="14"/><circle cx="88" cy="170" r="7" fill="#fff"/><circle cx="114" cy="170" r="7" fill="#fff"/></svg>
<h1>You're offline</h1>
<p>CloudVault needs an internet connection. Check your connection and try again.</p>
<button type="button" onclick="location.reload()">Try again</button>
</body>
</html>`;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(OFFLINE_HTML, {
          status: 503,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }),
    ),
  );
});
