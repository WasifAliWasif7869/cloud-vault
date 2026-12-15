import type { Readable } from "node:stream";
import { config } from "../../config/index.js";
import { AppError } from "../../lib/app-error.js";

interface WorkerRequestOptions {
  ownerId: string;
  body?: unknown;
  method?: "GET" | "POST" | "DELETE";
  storageBytes?: number;
}

interface WorkerFetchOptions {
  ownerId: string;
  method?: "GET" | "POST" | "DELETE";
  stream?: Readable;
  json?: unknown;
  signal?: AbortSignal;
  storageBytes?: number;
}

export const workerFetch = async (
  baseUrl: string,
  path: string,
  { ownerId, method, stream, json, signal, storageBytes }: WorkerFetchOptions,
): Promise<Response> => {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.rbi.workerSecret}`,
    "X-RBI-Owner": ownerId,
  };
  if (json !== undefined) headers["Content-Type"] = "application/json";
  if (stream) headers["Content-Type"] = "application/octet-stream";
  if (storageBytes !== undefined) headers["X-RBI-Storage"] = String(storageBytes);

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: method ?? (json === undefined && !stream ? "GET" : "POST"),
      headers,
      body: stream ?? (json === undefined ? undefined : JSON.stringify(json)),
      signal,
      ...(stream ? { duplex: "half" } : {}),
    } as RequestInit);
  } catch {
    throw AppError.internal("The isolated browser worker is unreachable");
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (response.status === 503) throw new AppError(503, "All browser sessions are in use, please try again shortly");
    if (response.status === 404) throw AppError.notFound(workerError(detail) ?? "Browser session not found");
    if (response.status === 400 || response.status === 413) {
      throw new AppError(response.status, workerError(detail) ?? "The browser rejected this request");
    }
    throw AppError.internal(`Browser worker error (${response.status}): ${detail.slice(0, 200)}`);
  }

  return response;
};

const workerError = (detail: string) => {
  try {
    const parsed = JSON.parse(detail) as { error?: unknown };
    return typeof parsed.error === "string" ? parsed.error : null;
  } catch {
    return null;
  }
};

export const workerRequest = async <T>(
  baseUrl: string,
  path: string,
  { ownerId, body, method, storageBytes }: WorkerRequestOptions,
): Promise<T> => {
  const response = await workerFetch(baseUrl, path, { ownerId, method, json: body, storageBytes });
  return (await response.json()) as T;
};
