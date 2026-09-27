import { isAxiosError } from "axios";
import pLimit from "p-limit";
import { toast } from "sonner";
import { useDownloadStore } from "@/stores/use-download-store";
import { DownloadItem, DownloadJobRecord, DownloadSource } from "../types";
import { getDownloadSource } from "./apis";
import {
  deleteDownloadJobFromDB,
  getAllDownloadJobsFromDB,
  getDownloadJobFromDB,
  saveDownloadJobInDB,
  updateDownloadJobInDB,
} from "./db";
import {
  claimSegment,
  isSegmentDone,
  LiveSegment,
  MAX_CONNECTIONS,
  planSegments,
  segmentLength,
  toLiveSegments,
  toPersistedSegments,
  totalDownloaded,
} from "./segments";

const FLUSH_SIZE = 1024 * 1024;
const PROGRESS_INTERVAL = 500;
const SOURCE_REFRESH_MARGIN = 5 * 60 * 1000;
const MAX_SEGMENT_RETRIES = 5;
const MAX_PARALLEL_DOWNLOADS = 3;
const ZIP_URL = `${process.env.NEXT_PUBLIC_BASE_BACKEND_URL}/documents/zip`;
const UNSUPPORTED_BROWSER_MESSAGE =
  "Downloads need a Chromium-based browser such as Chrome or Edge.";
const STALL_TIMEOUT = 8000;

type StopReason = "pause" | "cancel";

interface RunningJob {
  controller: AbortController;
  stopReason: StopReason | null;
}

interface ActiveJob extends RunningJob {
  segments: LiveSegment[];
  source: DownloadSource;
}

const activeJobs = new Map<string, RunningJob>();
const downloadLimit = pLimit(MAX_PARALLEL_DOWNLOADS);

interface DownloadableDocument {
  documentId: string;
  name: string;
  mimeType: string;
  size: number;
}

class DownloadError extends Error {}

const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError";

const errorMessage = (error: unknown) => {
  if (isAxiosError<BaseApiResponse>(error)) {
    return error.response?.data.message ?? "Couldn't reach the server";
  }
  if (error instanceof DownloadError) return error.message;
  return "The download was interrupted";
};

const ensureWritePermission = async (handle: FileSystemFileHandle) => {
  const options = { mode: "readwrite" } as const;
  if ((await handle.queryPermission(options)) === "granted") return true;
  return (await handle.requestPermission(options)) === "granted";
};

const toItemSegments = (segments: LiveSegment[]) =>
  segments.map(({ start, end, received, active }) => ({
    start,
    end,
    received,
    active,
  }));

const resolveSource = async (
  job: DownloadJobRecord,
  current?: DownloadSource,
) => {
  const isFresh =
    current &&
    (current.expiresAt === null ||
      current.expiresAt - Date.now() > SOURCE_REFRESH_MARGIN);
  return isFresh ? current : getDownloadSource(job.documentId);
};

const downloadSegment = async (
  job: ActiveJob,
  segment: LiveSegment,
  writer: WritableStreamDefaultWriter,
  onBytes: (bytes: number) => void,
) => {
  const refreshSource = async () => {
    job.source = await getDownloadSource(job.source.documentId);
  };

  for (let attempt = 0; ; attempt++) {
    const from = segment.start + segment.received;
    if (from > segment.end) return;

    const stall = new AbortController();
    let stallTimer = window.setTimeout(() => stall.abort(), STALL_TIMEOUT);
    const resetStall = () => {
      window.clearTimeout(stallTimer);
      stallTimer = window.setTimeout(() => stall.abort(), STALL_TIMEOUT);
    };

    try {
      const response = await fetch(job.source.url, {
        headers: { Range: `bytes=${from}-${segment.end}` },
        credentials: job.source.withCredentials ? "include" : "omit",
        signal: AbortSignal.any([job.controller.signal, stall.signal]),
      });
      if (response.status === 403 && !job.source.withCredentials) {
        await refreshSource();
        continue;
      }
      if (response.status === 200 && from > 0) {
        throw new DownloadError(
          "The server doesn't support resumable downloads",
        );
      }
      if (!response.ok || !response.body) {
        throw new DownloadError(`Download failed (${response.status})`);
      }

      const reader = response.body.getReader();
      let buffer: Uint8Array[] = [];
      let bufferedBytes = 0;
      let bufferStart = from;

      const flush = async () => {
        if (!bufferedBytes) return;
        const data = new Uint8Array(bufferedBytes);
        let offset = 0;
        for (const part of buffer) {
          data.set(part, offset);
          offset += part.length;
        }
        await writer.write({ type: "write", position: bufferStart, data });
        segment.downloaded += bufferedBytes;
        bufferStart += bufferedBytes;
        buffer = [];
        bufferedBytes = 0;
      };

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          resetStall();
          const remaining = segmentLength(segment) - segment.received;
          const chunk =
            value.length > remaining ? value.subarray(0, remaining) : value;
          buffer.push(chunk);
          bufferedBytes += chunk.length;
          segment.received += chunk.length;
          onBytes(chunk.length);
          if (bufferedBytes >= FLUSH_SIZE) await flush();
          if (isSegmentDone(segment)) {
            await reader.cancel();
            break;
          }
        }
      } finally {
        await flush();
      }

      if (isSegmentDone(segment)) return;
      throw new DownloadError("The connection closed early");
    } catch (error) {
      segment.received = segment.downloaded;
      if (job.controller.signal.aborted) return;
      if (stall.signal.aborted) continue;
      if (attempt >= MAX_SEGMENT_RETRIES) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(1000 * 2 ** attempt, 15000)),
      );
    } finally {
      window.clearTimeout(stallTimer);
    }
  }
};

const runDownload = async (id: string, initialSource?: DownloadSource) => {
  const { updateItem } = useDownloadStore.getState();
  const record = await getDownloadJobFromDB(id);
  if (!record || activeJobs.has(id)) return;

  updateItem({ id, status: "preparing", speed: 0, error: undefined });

  let source: DownloadSource;
  try {
    if (!(await ensureWritePermission(record.handle))) {
      throw new DownloadError("Permission to write the file was denied");
    }
    source = await resolveSource(record, initialSource);
  } catch (error) {
    updateItem({ id, status: "error", error: errorMessage(error) });
    await updateDownloadJobInDB(id, {
      status: "error",
      error: errorMessage(error),
    });
    return;
  }

  const job: ActiveJob = {
    controller: new AbortController(),
    stopReason: null,
    segments: toLiveSegments(record.segments),
    source,
  };
  activeJobs.set(id, job);

  const isFresh = totalDownloaded(record.segments) === 0;
  const writable = await record.handle.createWritable({
    keepExistingData: !isFresh,
  });
  if (isFresh && record.size > 0) await writable.truncate(record.size);
  const writer = writable.getWriter();

  let received = totalDownloaded(record.segments);
  let lastReceived = received;
  let lastTick = performance.now();
  let speed = 0;

  const report = () => {
    const now = performance.now();
    const instant = ((received - lastReceived) / (now - lastTick)) * 1000;
    speed = speed ? speed * 0.7 + instant * 0.3 : instant;
    lastReceived = received;
    lastTick = now;
    updateItem({
      id,
      status: "downloading",
      received,
      speed,
      segments: toItemSegments(job.segments),
      connections: job.segments.filter((segment) => segment.active).length,
    });
  };
  const ticker = window.setInterval(report, PROGRESS_INTERVAL);
  report();

  const worker = async () => {
    while (!job.controller.signal.aborted) {
      const segment = claimSegment(job.segments);
      if (!segment) return;
      try {
        await downloadSegment(job, segment, writer, (bytes) => {
          received += bytes;
        });
      } finally {
        segment.active = false;
      }
    }
  };

  let failure: unknown = null;
  try {
    await Promise.all(Array.from({ length: MAX_CONNECTIONS }, worker));
  } catch (error) {
    failure = error;
    job.controller.abort();
  } finally {
    window.clearInterval(ticker);
    activeJobs.delete(id);
  }

  const segments = toPersistedSegments(job.segments);
  const downloaded = totalDownloaded(segments);

  if (job.stopReason === "cancel") {
    await writer.abort().catch(() => {});
    return;
  }

  await writer.close();

  const isComplete =
    !failure && job.segments.every((segment) => isSegmentDone(segment));
  if (isComplete) {
    const completedAt = Date.now();
    await updateDownloadJobInDB(id, {
      segments,
      status: "completed",
      completedAt,
    });
    updateItem({
      id,
      status: "completed",
      received: record.size,
      speed: 0,
      segments: toItemSegments(job.segments),
      connections: 0,
      completedAt,
    });
    toast.success(`Downloaded ${record.name}`);
    return;
  }

  const status = failure ? "error" : "paused";
  const error = failure ? errorMessage(failure) : undefined;
  await updateDownloadJobInDB(id, { segments, status, error });
  updateItem({
    id,
    status,
    error,
    received: downloaded,
    speed: 0,
    segments: toItemSegments(job.segments),
    connections: 0,
  });
};

const isStillWanted = (id: string) =>
  useDownloadStore
    .getState()
    .items.some((item) => item.id === id && item.status === "queued");

const queueDownload = (id: string, source?: DownloadSource) => {
  useDownloadStore.getState().updateItem({ id, status: "queued", speed: 0 });
  return downloadLimit(async () => {
    if (!isStillWanted(id)) return;
    const record = await getDownloadJobFromDB(id);
    if (record?.kind === "zip") await runZipDownload(id);
    else await runDownload(id, source);
  });
};

const newItem = (
  item: Pick<
    DownloadItem,
    "id" | "kind" | "documentId" | "name" | "size" | "mimeType"
  >,
): DownloadItem => ({
  ...item,
  status: "preparing",
  received: 0,
  speed: 0,
  segments: [],
  connections: 0,
  createdAt: Date.now(),
});

const pickSaveFile = async (suggestedName: string) => {
  if (typeof window.showSaveFilePicker !== "function") {
    toast.error(UNSUPPORTED_BROWSER_MESSAGE);
    return null;
  }
  try {
    return await window.showSaveFilePicker({
      id: "cloudvault-downloads",
      suggestedName,
    });
  } catch (error) {
    if (!isAbortError(error)) toast.error("Couldn't open the save dialog");
    return null;
  }
};

const splitExtension = (name: string) => {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
};

const createUniqueFileHandle = async (
  directory: FileSystemDirectoryHandle,
  name: string,
  reserved: Set<string>,
) => {
  const [base, ext] = splitExtension(name);
  for (let index = 0; ; index++) {
    const candidate = index === 0 ? name : `${base} (${index})${ext}`;
    if (reserved.has(candidate.toLowerCase())) continue;
    try {
      await directory.getFileHandle(candidate);
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotFoundError") {
        reserved.add(candidate.toLowerCase());
        return directory.getFileHandle(candidate, { create: true });
      }
      throw error;
    }
  }
};

const createFileDownload = async (
  document: DownloadableDocument,
  handle: FileSystemFileHandle,
) => {
  const { addItem, updateItem } = useDownloadStore.getState();
  const item = newItem({
    id: crypto.randomUUID(),
    kind: "file",
    documentId: document.documentId,
    name: handle.name,
    size: document.size,
    mimeType: document.mimeType,
  });
  const { id, createdAt } = item;
  addItem(item);

  let source: DownloadSource;
  try {
    source = await getDownloadSource(document.documentId);
  } catch (error) {
    updateItem({ id, status: "error", error: errorMessage(error) });
    return;
  }

  const segments = planSegments(source.size);
  await saveDownloadJobInDB({
    id,
    kind: "file",
    documentId: document.documentId,
    name: handle.name,
    size: source.size,
    mimeType: source.mimeType,
    handle,
    segments,
    status: "queued",
    createdAt,
  });
  updateItem({
    id,
    size: source.size,
    segments: toItemSegments(toLiveSegments(segments)),
  });

  await queueDownload(id, source);
};

export const startDownload = async (document: DownloadableDocument) => {
  const handle = await pickSaveFile(document.name);
  if (handle) await createFileDownload(document, handle);
};

export const startDownloads = async (documents: DownloadableDocument[]) => {
  if (!documents.length) return;
  if (typeof window.showDirectoryPicker !== "function") {
    toast.error(UNSUPPORTED_BROWSER_MESSAGE);
    return;
  }

  let directory: FileSystemDirectoryHandle;
  try {
    directory = await window.showDirectoryPicker({
      id: "cloudvault-downloads",
      mode: "readwrite",
    });
  } catch (error) {
    if (!isAbortError(error)) toast.error("Couldn't open the folder picker");
    return;
  }

  const reserved = new Set<string>();
  const handles: [DownloadableDocument, FileSystemFileHandle][] = [];
  try {
    for (const document of documents) {
      handles.push([
        document,
        await createUniqueFileHandle(directory, document.name, reserved),
      ]);
    }
  } catch {
    toast.error(`Couldn't create files in "${directory.name}"`);
    return;
  }

  toast(
    `Downloading ${documents.length} ${documents.length === 1 ? "file" : "files"} to "${directory.name}"`,
  );
  await Promise.all(
    handles.map(([document, handle]) => createFileDownload(document, handle)),
  );
};

export const startZipDownload = async ({
  documentIds,
  name,
  size,
}: {
  documentIds: string[];
  name: string;
  size: number;
}) => {
  const handle = await pickSaveFile(name);
  if (!handle) return;

  const item = newItem({
    id: crypto.randomUUID(),
    kind: "zip",
    documentId: "",
    name: handle.name,
    size,
    mimeType: "application/zip",
  });
  useDownloadStore.getState().addItem(item);
  await saveDownloadJobInDB({
    id: item.id,
    kind: "zip",
    documentId: "",
    documentIds,
    name: handle.name,
    size,
    mimeType: "application/zip",
    handle,
    segments: [],
    status: "queued",
    createdAt: item.createdAt,
  });
  await queueDownload(item.id);
};

const readErrorMessage = async (response: Response) => {
  const body = (await response
    .json()
    .catch(() => null)) as BaseApiResponse | null;
  return body?.message ?? `Download failed (${response.status})`;
};

const runZipDownload = async (id: string) => {
  const { updateItem } = useDownloadStore.getState();
  const record = await getDownloadJobFromDB(id);
  if (!record?.documentIds || activeJobs.has(id)) return;

  const job: RunningJob = {
    controller: new AbortController(),
    stopReason: null,
  };
  activeJobs.set(id, job);
  updateItem({
    id,
    status: "preparing",
    received: 0,
    speed: 0,
    error: undefined,
  });

  let received = 0;
  let lastReceived = 0;
  let lastTick = performance.now();
  let speed = 0;
  const report = () => {
    const now = performance.now();
    const instant = ((received - lastReceived) / (now - lastTick)) * 1000;
    speed = speed ? speed * 0.7 + instant * 0.3 : instant;
    lastReceived = received;
    lastTick = now;
    updateItem({ id, status: "downloading", received, speed, connections: 1 });
  };
  let ticker: number | undefined;
  let writer: WritableStreamDefaultWriter | null = null;

  try {
    if (!(await ensureWritePermission(record.handle))) {
      throw new DownloadError("Permission to write the file was denied");
    }
    const response = await fetch(ZIP_URL, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentIds: record.documentIds }),
      signal: job.controller.signal,
    });
    if (!response.ok || !response.body) {
      throw new DownloadError(await readErrorMessage(response));
    }

    writer = (await record.handle.createWritable()).getWriter();
    ticker = window.setInterval(report, PROGRESS_INTERVAL);
    report();

    const reader = response.body.getReader();
    let buffer: Uint8Array[] = [];
    let bufferedBytes = 0;
    const flush = async () => {
      if (!bufferedBytes || !writer) return;
      const data = new Uint8Array(bufferedBytes);
      let offset = 0;
      for (const part of buffer) {
        data.set(part, offset);
        offset += part.length;
      }
      await writer.write(data);
      buffer = [];
      bufferedBytes = 0;
    };
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer.push(value);
      bufferedBytes += value.length;
      received += value.length;
      if (bufferedBytes >= FLUSH_SIZE) await flush();
    }
    await flush();
    await writer.close();

    const completedAt = Date.now();
    await updateDownloadJobInDB(id, {
      status: "completed",
      size: received,
      completedAt,
    });
    updateItem({
      id,
      status: "completed",
      size: received,
      received,
      speed: 0,
      connections: 0,
      completedAt,
    });
    toast.success(`Downloaded ${record.name}`);
  } catch (error) {
    await writer?.abort().catch(() => {});
    if (job.stopReason === "cancel") return;
    const message = errorMessage(error);
    await updateDownloadJobInDB(id, { status: "error", error: message });
    updateItem({
      id,
      status: "error",
      error: message,
      speed: 0,
      connections: 0,
    });
  } finally {
    window.clearInterval(ticker);
    activeJobs.delete(id);
  }
};

export const pauseDownload = (id: string) => {
  const job = activeJobs.get(id);
  useDownloadStore.getState().updateItem({ id, status: "paused", speed: 0 });
  if (!job) {
    void updateDownloadJobInDB(id, { status: "paused" });
    return;
  }
  job.stopReason = "pause";
  job.controller.abort();
};

export const resumeDownload = async (id: string) => {
  if (activeJobs.has(id)) return;
  await queueDownload(id);
};

export const cancelDownload = async (id: string) => {
  const job = activeJobs.get(id);
  const record = await getDownloadJobFromDB(id);
  if (job) {
    job.stopReason = "cancel";
    job.controller.abort();
  }
  useDownloadStore.getState().removeItem(id);
  await deleteDownloadJobFromDB(id);
  if (record && record.status !== "completed") {
    const handle = record.handle as FileSystemFileHandle & {
      remove?: () => Promise<void>;
    };
    await handle.remove?.().catch(() => {});
  }
};

export const removeDownload = async (id: string) => {
  if (activeJobs.has(id)) return;
  useDownloadStore.getState().removeItem(id);
  await deleteDownloadJobFromDB(id);
};

export const restoreDownloads = async () => {
  const jobs = await getAllDownloadJobsFromDB();
  const { items, addItem } = useDownloadStore.getState();
  jobs
    .sort((a, b) => a.createdAt - b.createdAt)
    .forEach((job) => {
      if (items.some((item) => item.id === job.id)) return;
      const kind = job.kind ?? "file";
      const isInterruptedZip = kind === "zip" && job.status !== "completed";
      const status =
        job.status === "completed"
          ? "completed"
          : job.status === "error" || isInterruptedZip
            ? "error"
            : "paused";
      addItem({
        id: job.id,
        kind,
        documentId: job.documentId,
        name: job.name,
        size: job.size,
        mimeType: job.mimeType,
        status,
        error: isInterruptedZip
          ? (job.error ?? "Interrupted. Retry to start the ZIP again.")
          : job.error,
        received: isInterruptedZip ? 0 : totalDownloaded(job.segments),
        speed: 0,
        segments: toItemSegments(toLiveSegments(job.segments)),
        connections: 0,
        createdAt: job.createdAt,
        completedAt: job.completedAt,
      });
    });
};
