import { ROUTES } from "@/lib/routes";
import { useOfflineFiles } from "@/stores/use-offline-files";

const PAGES_CACHE = "cloudvault-pages";
const MANIFEST_URL = "/offline-assets";
const MAX_CONNECTIONS = 6;

interface OfflineAssetsManifest {
  buildId: string;
  assets: string[];
}

const cacheAssets = async (assets: string[]) => {
  const queue = [...assets];
  const worker = async () => {
    for (let asset = queue.shift(); asset; asset = queue.shift()) {
      await fetch(asset).catch(() => null);
    }
  };
  await Promise.all(Array.from({ length: MAX_CONNECTIONS }, worker));
};

export const cacheOfflineShell = async () => {
  const cache = await caches.open(PAGES_CACHE);
  const pageUrl = new URL(ROUTES.OFFLINE, window.location.origin).href;
  const manifestUrl = new URL(MANIFEST_URL, window.location.origin).href;

  const [page, manifestResponse] = await Promise.all([
    fetch(pageUrl),
    fetch(manifestUrl),
  ]);
  if (page.ok && !page.redirected) await cache.put(pageUrl, page);
  if (!manifestResponse.ok) return;

  const manifest: OfflineAssetsManifest = await manifestResponse.json();
  const cached = await cache.match(manifestUrl);
  const previous: OfflineAssetsManifest | null = cached
    ? await cached.json()
    : null;
  if (previous?.buildId === manifest.buildId) return;

  await cacheAssets(manifest.assets);
  await cache.put(manifestUrl, Response.json(manifest));
};

export const warmOfflineShell = () => {
  if (!Object.keys(useOfflineFiles.getState().files).length) return;
  if (!navigator.onLine || !("caches" in window)) return;
  void cacheOfflineShell().catch(() => {});
};
