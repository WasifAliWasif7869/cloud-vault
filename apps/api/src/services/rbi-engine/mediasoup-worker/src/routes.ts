import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { basename } from "node:path";
import express, { type Request, type RequestHandler, type Response } from "express";
import { AppError } from "./app-error.ts";
import { config } from "./config.ts";
import { getRouter } from "./mediasoup.ts";
import type { Session } from "./session.ts";
import { sessionManager } from "./session-manager.ts";

const asHandler =
  (handler: (req: Request, res: Response) => unknown): RequestHandler =>
  (req, res) => {
    Promise.resolve(handler(req, res)).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Request failed";
      console.error("request failed", { path: req.path, error: message });
      res.status(error instanceof AppError ? error.statusCode : 500).json({ error: message });
    });
  };

const requireSecret: RequestHandler = (req, res, next) => {
  if (req.get("authorization") !== `Bearer ${config.secret}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

const requireOwner: RequestHandler = (req, res, next) => {
  const ownerId = req.get("x-rbi-owner");
  if (!ownerId) return res.status(400).json({ error: "Missing owner" });
  req.ownerId = ownerId;
  next();
};

const requireSession: RequestHandler = (req, res, next) => {
  const session = sessionManager.getOwned(req.params.id as string, req.ownerId);
  if (!session) return res.status(404).json({ error: "Session not found" });
  req.session = session;
  applyStorage(req, session);
  next();
};

const applyStorage = (req: Request, session: Session) => {
  const storageBytes = Number(req.get("x-rbi-storage"));
  if (session.browser && Number.isFinite(storageBytes) && storageBytes >= 0) {
    session.home.storageBytes = storageBytes;
  }
};

export const createRoutes = () => {
  const app = express();
  app.use(express.json({ limit: "256kb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, ...sessionManager.stats() });
  });

  app.use(requireSecret);

  app.get("/router-capabilities", (_req, res) => {
    res.json(getRouter().rtpCapabilities);
  });

  app.get("/stats", (_req, res) => res.json(sessionManager.stats()));

  app.use(requireOwner);

  app.post(
    "/sessions",
    asHandler(async (req, res) => {
      const mode = req.body?.mode === "anonymous" ? "anonymous" : "persistent";
      const session = await sessionManager.create(req.ownerId, mode);
      applyStorage(req, session);
      res.json({
        sessionId: session.id,
        routerRtpCapabilities: getRouter().rtpCapabilities,
        screen: { width: config.screen.width, height: config.screen.height },
      });
    }),
  );

  app.delete(
    "/sessions/:id",
    requireSession,
    asHandler(async (req, res) => {
      await sessionManager.destroy(req.params.id as string);
      res.json({ ok: true });
    }),
  );

  app.post(
    "/sessions/:id/transport",
    requireSession,
    asHandler(async (req, res) => {
      const { inputToken, options } = await req.session.createClientTransport();
      res.json({ ...options, inputToken });
    }),
  );

  app.post(
    "/sessions/:id/transport/connect",
    requireSession,
    asHandler(async (req, res) => {
      await req.session.connectClientTransport(req.body.dtlsParameters);
      res.json({ ok: true });
    }),
  );

  app.post(
    "/sessions/:id/consume",
    requireSession,
    asHandler(async (req, res) => {
      const consumers = await req.session.consume(req.body.rtpCapabilities);
      res.json({ consumers });
    }),
  );

  app.post(
    "/sessions/:id/consume/resume",
    requireSession,
    asHandler(async (req, res) => {
      await req.session.resumeConsumer(req.body.consumerId);
      res.json({ ok: true });
    }),
  );

  app.get(
    "/sessions/:id/home",
    requireSession,
    asHandler(async (req, res) => {
      const path = typeof req.query.path === "string" ? req.query.path : "";
      const entries = await req.session.home.list(path);
      res.json({ path: req.session.home.toRelative(req.session.home.resolve(path)), entries });
    }),
  );

  app.post(
    "/sessions/:id/home/import",
    requireSession,
    asHandler(async (req, res) => {
      const name = typeof req.query.name === "string" ? req.query.name : "";
      if (!name) throw new AppError(400, "Missing file name");
      const path = await req.session.home.write("CloudVault", name, req, config.profile.maxImportBytes);
      res.json({ path });
    }),
  );

  app.get(
    "/sessions/:id/home/file",
    requireSession,
    asHandler(async (req, res) => {
      const path = typeof req.query.path === "string" ? req.query.path : "";
      const [absolute] = await req.session.home.resolveFiles([path]);
      if (!absolute) throw new AppError(404, "File not found");
      const info = await stat(absolute);
      res.writeHead(200, {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(info.size),
        "X-File-Name": encodeURIComponent(basename(absolute)),
      });
      const stream = createReadStream(absolute);
      res.on("close", () => stream.destroy());
      stream.pipe(res);
    }),
  );

  return app;
};
