import type { Server } from "node:http";
import { type RawData, WebSocketServer } from "ws";
import type { InputMessage } from "./browser.ts";
import { config } from "./config.ts";
import { sessionManager } from "./session-manager.ts";

/**
 * WebSockets are not subject to CORS, so any page the user visits could reach
 * this port. The upgrade is gated on an allowlisted Origin plus a token that
 * only the authenticated backend can obtain, and the token binds the socket to
 * exactly one session.
 */
export const attachInputSocket = (httpServer: Server) => {
  const wss = new WebSocketServer({
    server: httpServer,
    path: "/input",
    verifyClient: ({ origin, req }, done) => {
      if (origin && !config.allowedOrigins.includes(origin)) {
        return done(false, 403, "Forbidden origin");
      }
      const token = new URL(req.url ?? "", "http://localhost").searchParams.get("token");
      if (!token || !sessionManager.findByToken(token)) return done(false, 401, "Unauthorized");
      done(true);
    },
  });

  wss.on("connection", (socket, req) => {
    const token = new URL(req.url ?? "", "http://localhost").searchParams.get("token");
    const session = sessionManager.findByToken(token);

    if (!session) {
      socket.close();
      return;
    }

    session.attachSocket(socket);
    console.info("input socket attached", { session: session.id });

    socket.on("message", async (raw: RawData) => {
      let message: InputMessage;
      try {
        // The only place client input is trusted to have a shape; `handleInput`
        // ignores any type it does not recognise.
        message = JSON.parse(raw.toString()) as InputMessage;
      } catch {
        return;
      }
      await session
        .handleInput(message)
        .catch((error: Error) => console.warn("input failed", { session: session.id, error: error.message }));
    });

    socket.on("close", () => {
      session.detachSocket(socket);
      console.info("input socket detached", { session: session.id });
    });
  });

  return wss;
};
