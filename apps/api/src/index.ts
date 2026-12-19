import { createServer } from "node:http";
import { createAdapter } from "@socket.io/redis-adapter";
import type { DefaultEventsMap } from "socket.io";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { config } from "./config/index.js";
import { connectToDB } from "./db/connection.js";
import { getChatProviders } from "./lib/chat/chat.providers.js";
import { logger } from "./lib/logger.js";
import { initMetrics, registerQueueMetrics, startMetricsServer } from "./lib/metrics.js";
import { closeModalInference, connectModalInference } from "./lib/modal-inference.js";
import { startSettingsSync } from "./lib/settings/index.js";
import { socketAuthMiddleware } from "./middleware/socket.middleware.js";
import connectToQdrant from "./qdrant/index.js";
import connectToRedis from "./redis/index.js";
import { startContainerManager, stopAllContainers } from "./services/rbi-engine/container-manager.js";
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from "./types/socket.js";

initMetrics("backend");
registerQueueMetrics();

const app = createApp();

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents, DefaultEventsMap, SocketData>(httpServer, {
  cors: {
    origin: config.allowedOrigins,
    credentials: true,
  },
});

io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
  const userId = socket.data.user?._id;
  if (userId) socket.join(userId.toString());
  socket.on("disconnect", (reason) => {
    logger.debug({ userId: userId?.toString(), reason }, "Socket disconnected");
  });
});

app.use((req, _res, next) => {
  req.io = io;
  next();
});

await connectToDB();
const res = await connectToRedis();
await startSettingsSync();
logger.info({ providers: getChatProviders().map(({ id, model }) => `${id} (${model})`) }, "AI chat providers");
await connectToQdrant();
if (config.computeBackend === "modal") logger.info(await connectModalInference(), "Modal ready");

io.adapter(createAdapter(res.pubClient, res.subClient));

await startContainerManager();

const metricsServer = startMetricsServer(config.metricsPort);

httpServer.listen(config.port, () => {
  logger.info({ port: config.port }, `Server running on http://localhost:${config.port}`);
});

const shutdown = async (signal: string) => {
  logger.info({ signal }, "Shutting down");
  await stopAllContainers();
  closeModalInference();
  metricsServer.close();
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
