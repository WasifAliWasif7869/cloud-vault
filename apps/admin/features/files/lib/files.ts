export interface FileOwner {
  id: string;
  email: string;
  name: string;
}

export interface AdminFile {
  documentId: string;
  name: string;
  size: number;
  mimeType: string | null;
  createdAt: string;
  owner: FileOwner | null;
}

export interface FailedFile extends AdminFile {
  fileId: string;
  failedAt: string | null;
}

export const FILE_TABS = [
  { value: "failed", label: "Failed processing" },
  { value: "largest", label: "Largest files" },
] as const;
