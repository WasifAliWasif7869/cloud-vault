import { documentAppOf } from "@/features/my-files/lib/document-windows";
import { pendingStatus } from "@/features/shared/common/documents/lib/document-status";
import type { DocumentItem } from "@/features/shared/types/documents";
import { formatBytes } from "@/lib/format";
import { useOfflineFiles } from "@/stores/use-offline-files";
import { toast } from "sonner";
import { mediaPlaylistAssets, planOfflineHls, storyboardImages } from "./hls";
import { cacheOfflineShell } from "./offline-page";

const OFFLINE_FILES_CACHE = "cloudvault-offline-files";
const MAX_CONNECTIONS = 4;
const PROGRESS_INTERVAL = 250;
const SPACE_HEADROOM = 1.1;
const PLAYLIST_TYPE = "application/vnd.apple.mpegurl";

interface TextAsset {
  url: string;
  body: string;
  contentType: string;
}

interface OfflinePlan {
  texts: TextAsset[];
  downloads: string[];
  estimate: number;
}

const activeSaves = new Map<string, AbortController>();

const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export const canSaveOffline = (document: DocumentItem) =>
  document.type === "file" &&
  !document.trashed &&
  !!document.fileUri &&
  !pendingStatus(document) &&
  !!documentAppOf(document);

const fetchAsset = async (url: string, signal: AbortSignal) => {
  const response = await fetch(url, { credentials: "include", signal });
  if (!response.ok) {
    throw new Error(`The server answered ${response.status}.`);
  }
  return response;
};

const fetchText = async (url: string, signal: AbortSignal) =>
  (await fetchAsset(url, signal)).text();

const planHls = async (
  document: DocumentItem,
  extras: string[],
  signal: AbortSignal,
): Promise<OfflinePlan> => {
  const masterUrl = document.fileUri!;
  const hls = planOfflineHls(masterUrl, await fetchText(masterUrl, signal));
  const playlists = await Promise.all(
    hls.playlistUrls.map(async (url) => ({
      url,
      body: await fetchText(url, signal),
    })),
  );
  const assets = playlists.map((playlist) =>
    mediaPlaylistAssets(playlist.url, playlist.body),
  );
  const duration = Math.max(0, ...assets.map((asset) => asset.duration));

  const storyboardUrl = document.meta.storyboard;
  const storyboard = storyboardUrl
    ? await fetchText(storyboardUrl, signal).catch(() => null)
    : null;

  return {
    texts: [
      { url: hls.master.url, body: hls.master.body, contentType: PLAYLIST_TYPE },
      ...playlists.map((playlist) => ({
        url: playlist.url,
        body: playlist.body,
        contentType: PLAYLIST_TYPE,
      })),
      ...(storyboardUrl && storyboard !== null
        ? [{ url: storyboardUrl, body: storyboard, contentType: "text/vtt" }]
        : []),
    ],
    downloads: [
      ...assets.flatMap((asset) => asset.urls),
      ...(storyboardUrl && storyboard
        ? storyboardImages(storyboardUrl, storyboard)
        : []),
      ...extras,
    ],
    estimate: Math.round((hls.bandwidth * duration) / 8),
  };
};

const planAssets = async (
  document: DocumentItem,
  signal: AbortSignal,
): Promise<OfflinePlan> => {
  const extras = [
    document.thumbnail,
    ...(document.meta.captions ?? []).map((caption) => caption.src),
  ].filter((url): url is string => !!url);

  if (document.fileUri!.includes(".m3u8")) {
    return planHls(document, extras, signal);
  }
  return {
    texts: [],
    downloads: [document.fileUri!, ...extras],
    estimate: document.size,
  };
};

const ensureSpace = async (bytes: number) => {
  if (!navigator.storage?.estimate) return;
  const { quota, usage } = await navigator.storage.estimate();
  if (quota === undefined || usage === undefined) return;
  const available = quota - usage;
  if (available < bytes * SPACE_HEADROOM) {
    throw new Error(
      `It needs about ${formatBytes(bytes)}, but this device only has ${formatBytes(Math.max(available, 0))} free for CloudVault.`,
    );
  }
};

const storeResponse = (
  cache: Cache,
  url: string,
  response: Response,
  onBytes: (bytes: number) => void,
) => {
  const counter = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      onBytes(chunk.byteLength);
      controller.enqueue(chunk);
    },
  });
  return cache.put(
    url,
    new Response(response.body?.pipeThrough(counter) ?? null, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    }),
  );
};

const notifyServiceWorker = async () => {
  const registration = await navigator.serviceWorker?.getRegistration();
  registration?.active?.postMessage({ type: "offline-files-changed" });
};

const cachePdfEngine = async (url: string) => {
  const cache = await caches.open(OFFLINE_FILES_CACHE);
  if (await cache.match(url)) return;
  const response = await fetch(url);
  if (response.ok) await cache.put(url, response);
};

const deleteCachedUrls = async (urls: string[]) => {
  if (!urls.length) return;
  const cache = await caches.open(OFFLINE_FILES_CACHE);
  await Promise.all(urls.map((url) => cache.delete(url)));
};

const preloadViewer = async (document: DocumentItem) => {
  const app = documentAppOf(document);
  switch (app?.appId) {
    case "pdf-viewer": {
      const [{ DEFAULT_PDFIUM_WASM_URL }] = await Promise.all([
        import("@embedpdf/pdfium"),
        import("@/features/shared/applications/pdf-viewer"),
      ]);
      await cachePdfEngine(DEFAULT_PDFIUM_WASM_URL);
      return;
    }
    case "spreadsheet-viewer":
      await import("@/features/shared/applications/spreadsheet-viewer");
      return;
    case "word-viewer":
      await import("@/features/shared/applications/word-viewer");
      return;
    case "markdown-editor":
      await import("@/features/shared/applications/markdown-editor");
      return;
    case "video-player":
      await import("hls.js");
      return;
  }
};

export const saveFileOffline = async (document: DocumentItem) => {
  const { documentId } = document;
  if (activeSaves.has(documentId) || !canSaveOffline(document)) return;

  const controller = new AbortController();
  activeSaves.set(documentId, controller);
  const { setSaving } = useOfflineFiles.getState();
  const previousUrls = new Set(
    useOfflineFiles.getState().files[documentId]?.urls ?? [],
  );
  const stored: string[] = [];
  let received = 0;
  let total = document.size;
  setSaving(documentId, { received, total });
  const ticker = window.setInterval(
    () => setSaving(documentId, { received, total }),
    PROGRESS_INTERVAL,
  );

  try {
    void navigator.storage?.persist?.();
    const plan = await planAssets(document, controller.signal);
    total = plan.estimate;
    await ensureSpace(plan.estimate);

    const cache = await caches.open(OFFLINE_FILES_CACHE);
    for (const text of plan.texts) {
      await cache.put(
        text.url,
        new Response(text.body, { headers: { "Content-Type": text.contentType } }),
      );
      stored.push(text.url);
      received += text.body.length;
    }

    const queue = [...new Set(plan.downloads)];
    const worker = async () => {
      for (let url = queue.shift(); url; url = queue.shift()) {
        controller.signal.throwIfAborted();
        const response = await fetchAsset(url, controller.signal);
        await storeResponse(cache, url, response, (bytes) => {
          received += bytes;
        });
        stored.push(url);
      }
    };
    await Promise.all(Array.from({ length: MAX_CONNECTIONS }, worker));

    const storedUrls = new Set(stored);
    await deleteCachedUrls(
      [...previousUrls].filter((url) => !storedUrls.has(url)),
    );
    useOfflineFiles.getState().addFile({
      document,
      urls: stored,
      bytes: received,
      savedAt: Date.now(),
    });
    await Promise.all([
      preloadViewer(document).catch(() => {}),
      cacheOfflineShell().catch(() => {}),
    ]);
    await notifyServiceWorker();
    if (!previousUrls.size) {
      toast.success(`“${document.name}” is available offline`);
    }
  } catch (error) {
    controller.abort();
    await deleteCachedUrls(stored.filter((url) => !previousUrls.has(url)));
    await notifyServiceWorker();
    if (!isAbortError(error)) {
      toast.error(`Couldn't make “${document.name}” available offline`, {
        description: errorMessage(error),
      });
    }
  } finally {
    window.clearInterval(ticker);
    activeSaves.delete(documentId);
    setSaving(documentId, null);
  }
};

export const removeOfflineFile = async (documentId: string) => {
  activeSaves.get(documentId)?.abort();
  const file = useOfflineFiles.getState().files[documentId];
  useOfflineFiles.getState().removeFile(documentId);
  if (file) await deleteCachedUrls(file.urls);
  await notifyServiceWorker();
};

export const syncOfflineFile = (document: DocumentItem) => {
  const file = useOfflineFiles.getState().files[document.documentId];
  if (!file) return;
  if (document.trashed || !document.fileUri) {
    void removeOfflineFile(document.documentId);
    return;
  }
  if (file.document.fileUri === document.fileUri) {
    useOfflineFiles.getState().updateDocument(document);
    return;
  }
  if (canSaveOffline(document)) void saveFileOffline(document);
};
