import { Emitter } from "@socket.io/redis-emitter";
import type { Server } from "socket.io";
import { redisClient } from "../redis/index.js";
export interface ServerToClientEvents {
  "processing-error": (data: { videoId: string; message: string }) => void;
}

export interface ClientToServerEvents {
  "todo-remove-it": () => void;
}

export type TypedSocketServer = Server<ClientToServerEvents, ServerToClientEvents>;

export const socketEmitter = new Emitter<ServerToClientEvents>(redisClient);
