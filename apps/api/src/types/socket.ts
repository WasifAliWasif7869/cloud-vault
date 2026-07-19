import { Emitter } from "@socket.io/redis-emitter";
import type { DefaultEventsMap, Server, Socket } from "socket.io";
import { redisClient } from "../redis/index.js";
export interface ThumbnailGeneratedPayload {
  documentId: string;
  thumbnail: string | null;
  meta?: Record<string, unknown>;
}

export interface ServerToClientEvents {
  "thumbnail-generated": (data: ThumbnailGeneratedPayload) => void;
}

export interface ClientToServerEvents {
  "todo-remove-it": () => void;
}

export interface SocketData {
  user: SessionType["user"];
  sessionId: SessionType["sessionId"];
  loggedDeviceDetails: SessionType["deviceDetails"];
}

export type TypedSocketServer = Server<ClientToServerEvents, ServerToClientEvents, DefaultEventsMap, SocketData>;

export type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, DefaultEventsMap, SocketData>;

export const socketEmitter = new Emitter<ServerToClientEvents>(redisClient);

export const emitThumbnailGenerated = (userId: string, data: ThumbnailGeneratedPayload) => {
  socketEmitter.to(userId).emit("thumbnail-generated", data);
};
