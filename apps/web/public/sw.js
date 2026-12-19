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

const PAGES_CACHE = "cloudvault-pages";
const ASSETS_CACHE = "cloudvault-assets";
const OFFLINE_FILES_CACHE = "cloudvault-offline-files";
const ASSETS_CACHE_LIMIT = 1500;
const OFFLINE_ROUTE = "/offline";
const PAGE_ROUTES = ["/my-files", "/recent", "/trashed", "/activity", "/google-drive", OFFLINE_ROUTE];
const MEDIA_PATH = /^\/d\/[^/]+\//;
const STORYBOARD_PATH = /^\/api\/v1\/documents\/[^/]+\/storyboard\.vtt$/;
const PDF_ENGINE_PREFIX = "https://cdn.jsdelivr.net/npm/@embedpdf/pdfium@";

const offlinePage = () =>
  new Response(OFFLINE_HTML, {
    status: 503,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });

const trimCache = async (cache, limit) => {
  const keys = await cache.keys();
  const excess = keys.length - limit;
  for (let index = 0; index < excess; index++) await cache.delete(keys[index]);
};

const handleNavigation = async (event) => {
  const url = new URL(event.request.url);
  const key = url.origin + url.pathname;
  const isPageRoute = PAGE_ROUTES.includes(url.pathname);

  try {
    const response = await fetch(event.request);
    if (isPageRoute && response.ok && !response.redirected && response.type === "basic") {
      const copy = response.clone();
      event.waitUntil(caches.open(PAGES_CACHE).then((cache) => cache.put(key, copy)));
    }
    return response;
  } catch {
    const cache = await caches.open(PAGES_CACHE);
    const cached = await cache.match(key);
    if (cached) return cached;
    if (await cache.match(url.origin + OFFLINE_ROUTE)) return Response.redirect(url.origin + OFFLINE_ROUTE, 302);
    return offlinePage();
  }
};

const cacheFirst = async (event, cacheName, limit) => {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(event.request, { ignoreVary: true });
  if (cached) return cached;
  const response = await fetch(event.request);
  if (response.ok) {
    const copy = response.clone();
    event.waitUntil(cache.put(event.request, copy).then(() => limit && trimCache(cache, limit)));
  }
  return response;
};

const staleWhileRevalidate = async (event) => {
  const cache = await caches.open(ASSETS_CACHE);
  const cached = await cache.match(event.request, { ignoreVary: true });
  const refresh = fetch(event.request).then(async (response) => {
    if (response.ok) await cache.put(event.request, response.clone());
    return response;
  });
  if (cached) {
    event.waitUntil(refresh.catch(() => {}));
    return cached;
  }
  return refresh;
};

const parseRange = (header, size) => {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === "" && match[2] === "")) return null;
  if (match[1] === "") return { start: Math.max(size - Number(match[2]), 0), end: size - 1 };
  const start = Number(match[1]);
  const end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  return start < size && start <= end ? { start, end } : null;
};

const fromOfflineCopy = async (request, cached) => {
  if (request.method === "HEAD") return new Response(null, { status: 200, headers: cached.headers });
  const rangeHeader = request.headers.get("range");
  if (!rangeHeader) return cached;

  const blob = await cached.blob();
  const range = parseRange(rangeHeader, blob.size);
  if (!range) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${blob.size}` } });
  }
  const headers = new Headers(cached.headers);
  headers.set("Content-Range", `bytes ${range.start}-${range.end}/${blob.size}`);
  headers.set("Content-Length", String(range.end - range.start + 1));
  headers.set("Accept-Ranges", "bytes");
  return new Response(blob.slice(range.start, range.end + 1), {
    status: 206,
    statusText: "Partial Content",
    headers,
  });
};

let offlineUrls = null;

const loadOfflineUrls = () =>
  caches
    .open(OFFLINE_FILES_CACHE)
    .then((cache) => cache.keys())
    .then((requests) => {
      offlineUrls = new Set(requests.map((request) => request.url));
      return offlineUrls;
    });

let offlineUrlsLoaded = loadOfflineUrls();

const serveOfflineFile = async (request) => {
  const cache = await caches.open(OFFLINE_FILES_CACHE);
  const cached = await cache.match(request.url, { ignoreVary: true });
  return cached ? fromOfflineCopy(request, cached) : Response.error();
};

const handleOfflineFile = (event) => {
  const { request } = event;
  const online = self.navigator.onLine;

  if (!offlineUrls) {
    if (!online) event.respondWith(offlineUrlsLoaded.then(() => serveOfflineFile(request)));
    return;
  }
  if (!offlineUrls.has(request.url)) return;
  if (online && new URL(request.url).pathname.endsWith("/master.m3u8")) return;
  event.respondWith(serveOfflineFile(request));
};

self.addEventListener("message", (event) => {
  if (event.data?.type === "offline-files-changed") {
    offlineUrlsLoaded = loadOfflineUrls();
    event.waitUntil(offlineUrlsLoaded);
  }
});

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" && request.method !== "HEAD") return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  if (sameOrigin && url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(event, ASSETS_CACHE, ASSETS_CACHE_LIMIT));
    return;
  }

  if (sameOrigin && ["image", "font", "manifest"].includes(request.destination)) {
    event.respondWith(staleWhileRevalidate(event));
    return;
  }

  if (
    !sameOrigin &&
    (MEDIA_PATH.test(url.pathname) || STORYBOARD_PATH.test(url.pathname) || request.url.startsWith(PDF_ENGINE_PREFIX))
  ) {
    handleOfflineFile(event);
  }
});
