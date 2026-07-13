import { post, put } from "@/lib/axios";
import type { AxiosProgressEvent } from "axios";
import { UploadFileApiParams, UploadFileApiResponse } from "../types";

export const apiEvents = new EventTarget();

export const initiateFileUpload = async ({
  hash,
  file,
  parentId,
  source,
  signal,
}: UploadFileApiParams) => {
  return (
    await post<UploadFileApiResponse>(
      `/documents/initiate`,
      {
        name: file.name,
        size: file.size,
        hash,
        mimeType: file.type,
        parentId,
        source,
      },
      { signal },
    )
  ).data.result;
};

export const uploadChunk = async ({
  url,
  blob,
  signal,
  onUploadProgress,
}: {
  url: string;
  blob: Blob;
  signal: AbortSignal;
  onUploadProgress?: (event: AxiosProgressEvent) => void;
}) => {
  const res = (
    await put(url, blob, { withCredentials: false, signal, onUploadProgress })
  ).headers;
  console.log(res);
  return res;
};

export const stitchFile = async ({ uploadId }: { uploadId: string }) => {
  const res = await post(`/documents/stitch/${uploadId}`);
  if (res.status === 200) {
    apiEvents.dispatchEvent(new CustomEvent("document-uploaded"));
  }
  console.log(res.data);
};
