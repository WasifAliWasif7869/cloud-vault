type StatusEnum =
  | "hashing"
  | "uploading"
  | "paused"
  | "cancelled"
  | "failed"
  | "error"
  | "completed";

export interface AddFileParams {
  handler: FileSystemFileHandle;
  status: StatusEnum;
  hash?: string;
}

export interface Handler {
  handler: FileSystemFileHandle;
}

interface FileOperationProps {
  id: string;
  handler: FileSystemFileHandle;
  status: StatusEnum;
  progress: number;
  speed: number;
  hash?: string;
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
}

export interface HashWorkerReturnMessage {
  hash?: string;
  progress?: number;
}

export interface UploadFileApiParams {
  hash: string;
  file: File;
  parentId?: string;
  signal: AbortSignal;
}

interface UploadFileApiNewFile {
  status: "new";
  signedUrls: string[];
  uploadId: string;
}

interface UploadFileApiProgressingFile {
  status: "progress";
  signedUrls: string[];
  uploadedParts: { partNumber: string; eTag: string }[];
  uploadId: string;
}
interface UploadFileApiCompletedFile {
  status: "completed";
  uploadId: string;
}
interface UploadFileApiExistingFile {
  status: "exist";
}
interface UploadFileApiCompletedFile {
  status: "completed";
  uploadId: string;
}

export type UploadFileApiResponse = BaseApiResponse & {
  result:
    | UploadFileApiNewFile
    | UploadFileApiProgressingFile
    | UploadFileApiCompletedFile
    | UploadFileApiExistingFile;
};
