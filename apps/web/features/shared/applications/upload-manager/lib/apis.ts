import { get } from "@/lib/axios";
import { UploadFileApiParams, UploadFileApiResponse } from "../types";

export const initiateFileUpload = async ({
  hash,
  size,
  name,
}: UploadFileApiParams) => {
  return (
    await get<UploadFileApiResponse>(`/documents/initiate`, {
      headers: {
        size,
        hash,
        name,
      },
    })
  ).data.result;
};
