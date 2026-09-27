import { get } from "@/lib/axios";
import { DownloadSource } from "../types";

export const getDownloadSource = async (documentId: string) => {
  return (
    await get<BaseApiResponse & { source: DownloadSource }>(
      `/documents/${encodeURIComponent(documentId)}/download-source`,
    )
  ).data.source;
};
