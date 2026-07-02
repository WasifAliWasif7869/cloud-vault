import { post, put } from "@/lib/axios";
import { UploadFileApiParams, UploadFileApiResponse } from "../types";

export const apiEvents = new EventTarget();

export const initiateFileUpload = async ({
  hash,
  file,
  parentId,
}: UploadFileApiParams) => {
  return (
    await post<UploadFileApiResponse>(`/documents/initiate/11`, {
      name: file.name,
      size: file.size,
      hash,
      mimeType: file.type,
      parentId,
    })
  ).data.result;
};

export const uploadChunk = async ({
  url,
  blob,
}: {
  url: string;
  blob: Blob;
}) => {
  const res = (await put(url, blob, { withCredentials: false })).headers;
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
