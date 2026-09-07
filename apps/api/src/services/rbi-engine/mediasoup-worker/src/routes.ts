import express, { type Request, type RequestHandler, type Response } from "express";
import { AppError } from "./app-error.ts";
import { config } from "./config.ts";
import { getRouter } from "./mediasoup.ts";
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

/** Every route but /health is called by the backend, never by a browser. */
const requireSecret: RequestHandler = (req, res, next) => {
  if (req.get("authorization") !== `Bearer ${config.secret}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

/**
 * The owner id comes from the backend, which has already authenticated the user.
 * The worker treats it as opaque and uses it only to scope sessions.
 */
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
  next();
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
      const session = await sessionManager.create(req.ownerId);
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

  return app;
};
