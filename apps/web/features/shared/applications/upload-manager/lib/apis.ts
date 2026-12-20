import { del, post, put } from "@/lib/axios";
import type { AxiosProgressEvent } from "axios";
import {
  SignUploadPartsApiResponse,
  UploadFileApiParams,
  UploadFileApiResponse,
} from "../types";
import { getMimeType } from "./utility-functions";

export const apiEvents = new EventTarget();

export const initiateFileUpload = async ({
  hash,
  partHashes,
  file,
  parentId,
  source,
  connectorId,
}: UploadFileApiParams) => {
  return (
    await post<UploadFileApiResponse>(`/documents/initiate`, {
      name: file.name,
      size: file.size,
      hash,
      partHashes,
      mimeType: await getMimeType(file),
      parentId,
      source,
      ...(connectorId ? { connectorId } : {}),
    })
  ).data.result;
};

export const signUploadParts = async (
  documentId: string,
  partNumbers: number[],
) =>
  (
    await post<SignUploadPartsApiResponse>(`/documents/sign-parts/${documentId}`, {
      partNumbers,
    })
  ).data.parts;

export const uploadChunk = async ({
  url,
  headers,
  blob,
  signal,
  onUploadProgress,
}: {
  url: string;
  headers: Record<string, string>;
  blob: Blob;
  signal: AbortSignal;
  onUploadProgress?: (event: AxiosProgressEvent) => void;
}) => {
  const res = (
    await put(url, blob, {
      withCredentials: false,
      headers,
      signal,
      onUploadProgress,
    })
  ).headers;
  console.log(res);
  return res;
};

export const getDriveUploadedBytes = async ({
  sessionUrl,
  size,
  signal,
}: {
  sessionUrl: string;
  size: number;
  signal: AbortSignal;
}) => {
  const res = await put(sessionUrl, null, {
    withCredentials: false,
    signal,
    headers: { "Content-Range": `bytes */${size}` },
    validateStatus: (status) =>
      status === 308 || status === 200 || status === 201,
  });
  if (res.status === 200 || res.status === 201) {
    return { uploaded: size, data: res.data };
  }
  const range = res.headers["range"];
  if (!range) return { uploaded: 0 };
  return { uploaded: Number(range.split("-")[1]) + 1 };
};

export const uploadDriveChunk = async ({
  sessionUrl,
  blob,
  start,
  total,
  signal,
  onUploadProgress,
}: {
  sessionUrl: string;
  blob: Blob;
  start: number;
  total: number;
  signal: AbortSignal;
  onUploadProgress?: (event: AxiosProgressEvent) => void;
}) => {
  const end = start + blob.size - 1;
  const res = await put(sessionUrl, blob, {
    withCredentials: false,
    signal,
    onUploadProgress,
    headers: { "Content-Range": `bytes ${start}-${end}/${total}` },
    validateStatus: (status) =>
      status === 308 || status === 200 || status === 201,
  });
  return {
    completed: res.status === 200 || res.status === 201,
    data: res.data,
  };
};

export const terminateUpload = async (documentId: string) => {
  await del(`/documents/terminate-upload/${documentId}`);
};

export const stitchFile = async ({
  documentId,
  driveFileId,
}: {
  documentId: string;
  driveFileId?: string;
}) => {
  const res = await post(
    `/documents/stitch/${documentId}`,
    driveFileId ? { driveFileId } : undefined,
  );
  if (res.status === 200) {
    apiEvents.dispatchEvent(new CustomEvent("document-uploaded"));
  }
  console.log(res.data);
};
