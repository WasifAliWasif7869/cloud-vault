export type DocumentType = "file" | "folder";

export type DocumentSource = "GoogleDrive" | "uploaded";

export type DocumentStatus =
  "processing" | "ready" | "failed" | "syncing" | "unsupported";

export interface DocumentItem {
  _id: string;
  userId: string;
  documentId: string;
  __v: number;
  createdAt: string;
  updatedAt: string;
  fileExtension: string | null;
  fileId: string;
  fileUri: string | null;
  source: DocumentSource;
  connectorId: string | null;
  mimeType: string;
  name: string;
  originViewLink: string;
  parentId: string;
  size: number;
  starred: boolean;
  thumbnail: string | null;
  trashed: boolean;
  type: DocumentType;
  status?: DocumentStatus;
  progress?: number;
  childCount?: number;
  meta: {
    columns?: number;
    rows?: number;
    width?: number;
    height?: number;
    totalFrames?: number;
    interval?: number;
    duration?: number;
    storyboard?: string;
    captions?: CaptionTrack[];
  } & Record<string, unknown>;
}

export type PlayableDocument = DocumentItem & { startTime?: number };

export interface CaptionTrack {
  src: string;
  label: string;
  language: string | null;
  isDefault: boolean;
  isForced: boolean;
}

export interface DocumentsListResponse {
  success: boolean;
  message: string;
  files: DocumentItem[];
  breadcrumbs: { id: string; name: string }[];
}
