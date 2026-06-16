import { post } from "@/lib/axios";

export interface InitiateUploadPayload {
  hash: string;
  totalParts: number;
  filename: string;
  size: number;
  mimeType: string;
  parentId: string | null;
}

/** Each entry maps a part number to its signed URL, e.g. `{ "partNumber-3": "https://..." }`. */
export type SignedUrlPart = Record<string, string>;

export interface InitiateUploadResponse extends BaseApiResponse {
  /** Only the part numbers still missing on the backend. */
  result: SignedUrlPart[];
}

export interface UploadPart {
  partNumber: number;
  url: string;
}

/** Flatten the backend's `[{ "partNumber-N": url }]` shape into typed parts. */
export const parseSignedUrlParts = (result: SignedUrlPart[]): UploadPart[] =>
  result.flatMap((entry) =>
    Object.entries(entry).map(([key, url]) => ({
      // Key may be "partNumber-3" or "3" — keep only the digits.
      partNumber: Number(key.replace(/\D/g, "")),
      url,
    })),
  );

/** Ask the backend for signed URLs of the missing parts of this upload. */
export const initiateUpload = (payload: InitiateUploadPayload) =>
  post<InitiateUploadResponse, InitiateUploadPayload>(
    "/documents/upload",
    payload,
  ).then((res) => res.data);
