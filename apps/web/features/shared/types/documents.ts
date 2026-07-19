export type DocumentType = "file" | "folder";

export interface DocumentItem {
  _id: string;
  userId: string;
  documentId: string;
  __v: number;
  createdAt: string;
  updatedAt: string;
  fileExtension: string | null;
  fileUri: string | null;
  integrationId: "GoogleDrive" | "uploaded";
  mimeType: string;
  name: string;
  originViewLink: string;
  parentId: string;
  size: number;
  starred: boolean;
  thumbnail: string | null;
  trashed: boolean;
  type: DocumentType;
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
  } & Record<string, string | number | boolean>;
}

export interface DocumentsListResponse {
  success: boolean;
  message: string;
  files: DocumentItem[];
  breadcrumbs: { id: string; name: string }[];
}
