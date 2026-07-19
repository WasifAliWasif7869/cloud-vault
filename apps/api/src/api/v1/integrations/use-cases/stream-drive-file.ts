import type { Readable } from "node:stream";
import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveClientForIntegration } from "../drive.shared.js";

export interface MediaStreamResponse {
  statusCode: number;
  headers: Record<string, string>;
  stream: Readable;
}

export const streamDriveFile = async ({
  userId,
  fileId,
  range,
}: {
  userId: string;
  fileId: string;
  range?: string;
}): Promise<MediaStreamResponse> => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const drive = createDriveClientForIntegration(integration);
  const res = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "stream", headers: range ? { Range: range } : {} },
  );

  const resHeaders = res.headers as unknown as Record<string, string | undefined>;
  const headers: Record<string, string> = { "Accept-Ranges": "bytes" };
  const contentType = resHeaders["content-type"];
  const contentLength = resHeaders["content-length"];
  const contentRange = resHeaders["content-range"];
  if (contentType) headers["Content-Type"] = contentType;
  if (contentLength) headers["Content-Length"] = contentLength;
  if (contentRange) headers["Content-Range"] = contentRange;

  return {
    statusCode: res.status === 206 ? 206 : 200,
    headers,
    stream: res.data as unknown as Readable,
  };
};
