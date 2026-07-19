import { createServer } from "node:http";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { config } from "./config/index.js";
import { connectToDB } from "./db/connection.js";
import { socketAuthMiddleware } from "./middleware/socket.middleware.js";
import connectToRedis from "./redis/index.js";
import { createAdapter } from "@socket.io/redis-adapter";
import type { ClientToServerEvents, ServerToClientEvents } from "./types/socket.js";

const app = createApp();

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: config.frontendBaseUrl,
    credentials: true,
  },
});

io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
  console.log("socket mil gaee");
  console.log(socket.id);
  socket.on("disconnect", (e) => {
    console.log(e);
  });
});

app.use((req, _res, next) => {
  req.io = io;
  next();
});

await connectToDB();
const res = await connectToRedis();

io.adapter(createAdapter(res.pubClient, res.subClient));

httpServer.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
