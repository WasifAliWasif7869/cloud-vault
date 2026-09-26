import crypto from "node:crypto";
import type { Request, Response } from "express";
import { config } from "../../../config/index.js";
import { authorizeEdgeDocument } from "./use-cases/authorize-edge-document.js";

const isMediaWorker = (provided: string | undefined) => {
  const expected = config.mediaCdn?.workerSecret;
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export const authorizeDocument = async (req: Request, res: Response) => {
  if (!isMediaWorker(req.get("x-media-worker-secret"))) return res.forbidden("Unknown caller");
  const sessionToken = req.get("x-session-token");
  if (!sessionToken) return res.unauthorized("Missing session");
  const assets = await authorizeEdgeDocument({
    sessionToken,
    userAgent: req.get("x-client-user-agent") ?? "",
    documentId: req.params.documentId as string,
  });
  res.setHeader("Cache-Control", "no-store");
  return res.ok({ message: "Authorized", assets });
};
