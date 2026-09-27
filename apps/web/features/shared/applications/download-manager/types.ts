export type DownloadKind = "file" | "zip";

export type DownloadStatus =
  "queued" | "preparing" | "downloading" | "paused" | "completed" | "error";

export interface DownloadSegment {
  start: number;
  end: number;
  downloaded: number;
}

export interface DownloadSegmentProgress {
  start: number;
  end: number;
  received: number;
  active: boolean;
}

export interface ZipPreparation {
  checkedFiles: number;
  totalFiles: number;
  checkedBytes: number;
  totalBytes: number;
}

export interface ZipPlanToken {
  plan: string;
  signature: string;
}

export interface DownloadItem {
  preparation?: ZipPreparation;
  id: string;
  kind: DownloadKind;
  documentId: string;
  name: string;
  size: number;
  mimeType: string;
  status: DownloadStatus;
  received: number;
  speed: number;
  segments: DownloadSegmentProgress[];
  connections: number;
  error?: string;
  createdAt: number;
  completedAt?: number;
}

export interface DownloadJobRecord {
  id: string;
  kind: DownloadKind;
  documentId: string;
  documentIds?: string[];
  zipPlan?: ZipPlanToken;
  planStale?: boolean;
  name: string;
  size: number;
  mimeType: string;
  handle: FileSystemFileHandle;
  segments: DownloadSegment[];
  status: DownloadStatus;
  error?: string;
  createdAt: number;
  completedAt?: number;
}

export interface DownloadSource {
  documentId: string;
  name: string;
  mimeType: string;
  size: number;
  url: string;
  withCredentials: boolean;
  expiresAt: number | null;
  body?: ZipPlanToken;
}

export interface DownloadStore {
  items: DownloadItem[];
  addItem: (item: DownloadItem) => void;
  updateItem: (item: Partial<DownloadItem> & { id: string }) => void;
  removeItem: (id: string) => void;
}
