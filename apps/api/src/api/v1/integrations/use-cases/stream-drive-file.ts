import type { Readable } from "node:stream";
import { createDriveClientForConnector, getOwnedDriveConnector } from "../drive.shared.js";

export interface MediaStreamResponse {
  statusCode: number;
  headers: Record<string, string>;
  stream: Readable;
}

export const streamDriveFile = async ({
  userId,
  connectorId,
  fileId,
  range,
}: {
  userId: string;
  connectorId: string;
  fileId: string;
  range?: string;
}): Promise<MediaStreamResponse> => {
  const connector = await getOwnedDriveConnector(userId, connectorId);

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
