import { createServer } from "node:http";
import { config } from "./src/config.ts";
import { attachInputSocket } from "./src/input-socket.ts";
import { startMediasoup } from "./src/mediasoup.ts";
import { createRoutes } from "./src/routes.ts";
import { sessionManager } from "./src/session-manager.ts";

const main = async () => {
  if (!config.secret) {
    console.error("RBI_WORKER_SECRET is required: refusing to start an unauthenticated worker");
    process.exit(1);
  }

  await startMediasoup();
  sessionManager.start();

  const httpServer = createServer(createRoutes());
  attachInputSocket(httpServer);

  httpServer.listen(config.port, () => {
    console.info("rbi worker listening", {
      port: config.port,
      maxSessions: config.session.max,
      screen: `${config.screen.width}x${config.screen.height}@${config.screen.framerate}`,
    });
  });

  const shutdown = async (signal: string) => {
    console.info("shutting down", { signal });
    await sessionManager.destroyAll();
    httpServer.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
};

main().catch((error: Error) => {
  console.error("worker failed to start", { error: error.message });
  process.exit(1);
});
