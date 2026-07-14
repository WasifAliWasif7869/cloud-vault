import { createServer } from "node:http";
import { createApp } from "./app.js";
import { config } from "./config/index.js";
import { connectToDB } from "./db/connection.js";
import connectToRedis from "./redis/index.js";
import { Server } from "socket.io";

const app = createApp();

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: config.frontendBaseUrl,
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("socket mil gaee");
  console.log(socket.id);
  socket.on("disconnect", (e) => {
    console.log(e);
  });
});

await connectToDB();
await connectToRedis();

httpServer.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});
