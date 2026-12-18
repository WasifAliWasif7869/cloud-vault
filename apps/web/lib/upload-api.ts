import { post } from "@/lib/axios";

export interface InitiateUploadPayload {
  hash: string;
  totalParts: number;
  filename: string;
  size: number;
  mimeType: string;
  parentId: string | null;
}

export type SignedUrlPart = Record<string, string>;

export interface InitiateUploadResponse extends BaseApiResponse {
  result: SignedUrlPart[];
}

export interface UploadPart {
  partNumber: number;
  url: string;
}

export const parseSignedUrlParts = (result: SignedUrlPart[]): UploadPart[] =>
  result.flatMap((entry) =>
    Object.entries(entry).map(([key, url]) => ({
      partNumber: Number(key.replace(/\D/g, "")),
      url,
    })),
  );

export const initiateUpload = (payload: InitiateUploadPayload) =>
  post<InitiateUploadResponse, InitiateUploadPayload>(
    "/documents/upload",
    payload,
  ).then((res) => res.data);
