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
  partHashes?: string[];
  parentId?: string;
  source?: string;
  connectorId?: string;
  documentId?: string;
  driveFileId?: string;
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
  partHashes?: string[];
  progress?: number;
}

export interface FileHashes {
  hash: string;
  partHashes: string[];
}

export interface UploadFileApiParams {
  hash: string;
  partHashes: string[];
  file: File;
  parentId?: string;
  source?: string;
  connectorId?: string;
}

interface UploadFileApiNewFile {
  id: string;
  source: "uploaded";
  status: "new";
  uploadId: string;
}

interface UploadFileApiProgressingFile {
  id: string;
  source: "uploaded";
  status: "progress";
  uploadedParts: { partNumber: string; eTag: string }[];
  uploadId: string;
}
interface UploadFileApiCompletedFile {
  id: string;
  source: "uploaded";
  status: "completed";
  uploadId: string;
}
interface UploadFileApiExistingFile {
  id: string;
  source: "uploaded";
  status: "exist";
}
interface UploadFileApiDriveFile {
  id: string;
  source: "drive";
  status: "new" | "progress";
  sessionUrl: string;
  uploadId: string;
}
interface UploadFileApiDriveExistingFile {
  id: string;
  source: "drive";
  status: "exist";
}

export interface SignedUploadPart {
  partNumber: number;
  url: string;
  headers: Record<string, string>;
}

export type SignUploadPartsApiResponse = BaseApiResponse & {
  parts: SignedUploadPart[];
};

export type UploadFileApiResponse = BaseApiResponse & {
  result:
    | UploadFileApiNewFile
    | UploadFileApiProgressingFile
    | UploadFileApiCompletedFile
    | UploadFileApiExistingFile
    | UploadFileApiDriveFile
    | UploadFileApiDriveExistingFile;
};
