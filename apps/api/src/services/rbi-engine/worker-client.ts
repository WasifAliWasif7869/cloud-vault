import { config } from "../../config/index.js";
import { AppError } from "../../lib/app-error.js";

interface WorkerRequestOptions {
  ownerId: string;
  body?: unknown;
  method?: "GET" | "POST" | "DELETE";
}

/**
 * The worker trusts this backend and nothing else: every call carries the shared
 * secret, and the owner id scopes the session so one user can never address
 * another user's browser.
 */
export const workerRequest = async <T>(path: string, { ownerId, body, method }: WorkerRequestOptions): Promise<T> => {
  const resolvedMethod = method ?? (body === undefined ? "GET" : "POST");

  let response: Response;
  try {
    response = await fetch(`${config.rbi.workerUrl}${path}`, {
      method: resolvedMethod,
      headers: {
        Authorization: `Bearer ${config.rbi.workerSecret}`,
        "X-RBI-Owner": ownerId,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw AppError.internal("The isolated browser worker is unreachable");
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (response.status === 503) throw new AppError(503, "All browser sessions are in use, please try again shortly");
    if (response.status === 404) throw AppError.notFound("Browser session not found");
    throw AppError.internal(`Browser worker error (${response.status}): ${detail.slice(0, 200)}`);
  }

  return (await response.json()) as T;
};
