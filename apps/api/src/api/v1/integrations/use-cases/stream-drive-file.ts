import type { Readable } from "node:stream";
import { findDriveConnector } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveClientForConnector } from "../drive.shared.js";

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
  const connector = await findDriveConnector(userId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");

  const drive = createDriveClientForConnector(connector);
  const res = await drive.files.get(
    { fileId, alt: "media" },
    { responseType: "stream", headers: range ? { Range: range } : {} },
  );

  const headers: Record<string, string> = { "Accept-Ranges": "bytes" };
  const getHeader = (name: string): string | undefined => {
    const h = res.headers as unknown as {
      get?: (name: string) => string | null;
      [key: string]: unknown;
    };
    if (typeof h.get === "function") return h.get(name) ?? undefined;
    return h[name] as string | undefined;
  };
  const contentType = getHeader("content-type");
  const contentLength = getHeader("content-length");
  const contentRange = getHeader("content-range");
  if (contentType) headers["Content-Type"] = contentType;
  if (contentLength) headers["Content-Length"] = contentLength;
  if (contentRange) headers["Content-Range"] = contentRange;
  return {
    statusCode: res.status === 206 ? 206 : 200,
    headers,
    stream: res.data,
  };
};
