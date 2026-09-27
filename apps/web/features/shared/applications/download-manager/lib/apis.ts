import { get, post } from "@/lib/axios";
import { DownloadSource, ZipPlanToken } from "../types";

export const getDownloadSource = async (documentId: string) => {
  return (
    await get<BaseApiResponse & { source: DownloadSource }>(
      `/documents/${encodeURIComponent(documentId)}/download-source`,
    )
  ).data.source;
};

export interface ZipPlanResponse extends ZipPlanToken {
  name: string;
  size: number;
  fileCount: number;
}

export const createZipPlan = async (
  documentIds: string[],
  requestId: string,
) => {
  return (
    await post<BaseApiResponse & { zip: ZipPlanResponse }>(
      "/documents/zip/plan",
      { documentIds, requestId },
    )
  ).data.zip;
};
