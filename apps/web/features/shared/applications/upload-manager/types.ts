export type TagEnum = "already-exists" | "waiting";

export type StatusEnum =
  | "hashing"
  | "uploading"
  | "paused"
  | "cancelled"
  | "failed"
  | "error"
  | "completed";

interface FileOperationProps {
  id: string;
  handler: FileSystemFileHandle;
  status: StatusEnum;
  progress: number;
  speed: number;
  hash?: string;
  tag?: TagEnum;
  source?: string;
}
export interface UploadStore {
  files: StoreFile[];
  addFile: (args: FileOperationProps) => Promise<void>;
  updateFile: (args: Partial<Omit<FileOperationProps, "handler">>) => void;
  removeFile: (id: string) => void;
  restoreFile: (file: StoreFile) => void;
}

export interface UploadJobRecord {
  id: string;
  handler: FileSystemFileHandle;
  hash: string;
  parentId?: string;
  source?: string;
  sessionUrl?: string;
  status: StatusEnum;
  progress: number;
  name: string;
  size: number;
  mimeType: string;
}

export interface StoreFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  status: StatusEnum;
  speed: number;
  progress: number;
  hash?: string;
  tag?: TagEnum;
  source?: string;
}

export interface HashWorkerReturnMessage {
  hash?: string;
  progress?: number;
}

export interface UploadFileApiParams {
  hash: string;
  file: File;
  parentId?: string;
  source?: string;
  signal: AbortSignal;
}

interface UploadFileApiNewFile {
  source: "uploaded";
  status: "new";
  signedUrls: string[];
  uploadId: string;
}

interface UploadFileApiProgressingFile {
  source: "uploaded";
  status: "progress";
  signedUrls: string[];
  uploadedParts: { partNumber: string; eTag: string }[];
  uploadId: string;
}
interface UploadFileApiCompletedFile {
  source: "uploaded";
  status: "completed";
  uploadId: string;
}
interface UploadFileApiExistingFile {
  source: "uploaded";
  status: "exist";
}
interface UploadFileApiDriveFile {
  source: "drive";
  status: "new" | "progress";
  sessionUrl: string;
  uploadId: string;
}
interface UploadFileApiDriveExistingFile {
  source: "drive";
  status: "exist";
}

export type UploadFileApiResponse = BaseApiResponse & {
  result:
    | UploadFileApiNewFile
    | UploadFileApiProgressingFile
    | UploadFileApiCompletedFile
    | UploadFileApiExistingFile
    | UploadFileApiDriveFile
    | UploadFileApiDriveExistingFile;
};
