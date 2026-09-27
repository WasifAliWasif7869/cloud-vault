import type { DocumentItem } from "@/features/shared/types/documents";
import { formatBytes } from "@/lib/format";
import type { DownloadItem, DownloadStatus } from "../types";

export const STATUS_LABEL: Record<DownloadStatus, string> = {
  preparing: "Preparing…",
  downloading: "Downloading",
  paused: "Paused",
  completed: "Completed",
  error: "Failed",
};

export function formatSpeed(bytesPerSecond: number) {
  return `${formatBytes(Math.max(bytesPerSecond, 0))}/s`;
}

export function formatEta(item: DownloadItem) {
  if (item.speed <= 0) return null;
  const seconds = Math.ceil((item.size - item.received) / item.speed);
  if (seconds < 60) return `${seconds}s left`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s left`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m left`;
}

export function getProgressPercent(item: DownloadItem) {
  if (item.status === "completed") return 100;
  if (item.size <= 0) return 0;
  return Math.min(100, (item.received / item.size) * 100);
}

export function toIconDocument(item: DownloadItem) {
  return {
    name: item.name,
    type: "file",
    mimeType: item.mimeType,
    fileExtension: null,
    thumbnail: null,
  } as unknown as DocumentItem;
}

export const isActiveDownload = (item: DownloadItem) =>
  item.status === "downloading" || item.status === "preparing";
