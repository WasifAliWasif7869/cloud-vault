import { Emitter } from "@socket.io/redis-emitter";
import type { DefaultEventsMap, Server, Socket } from "socket.io";
import type { ClientDocument } from "../api/v1/documents/documents.serializer.js";
import { redisClient } from "../redis/index.js";
export interface ThumbnailGeneratedPayload {
  documentId: string;
  thumbnail: string | null;
  meta?: Record<string, unknown>;
}

export interface SubscriptionUpdatedPayload {
  subscription: SessionType["user"]["subscription"];
}

export interface ServerToClientEvents {
  "thumbnail-generated": (data: ThumbnailGeneratedPayload) => void;
  "documents-deleted": (data: { documentIds: string[] }) => void;
  "documents-added": (data: { documentIds: string[] }) => void;
  "documents-updated": (data: { documents: ClientDocument[] }) => void;
  "subscription-updated": (data: SubscriptionUpdatedPayload) => void;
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

export const emitDocumentsDeleted = (userId: string, documentIds: string[]) => {
  if (!documentIds.length) return;
  socketEmitter.to(userId).emit("documents-deleted", { documentIds });
};

export const emitDocumentsAdded = (userId: string, documentIds: string[]) => {
  if (!documentIds.length) return;
  socketEmitter.to(userId).emit("documents-added", { documentIds });
};

export const emitDocumentsUpdated = (userId: string, documents: ClientDocument[]) => {
  if (!documents.length) return;
  socketEmitter.to(userId).emit("documents-updated", { documents });
};

export const emitSubscriptionUpdated = (userId: string, subscription: SessionType["user"]["subscription"]) => {
  socketEmitter.to(userId).emit("subscription-updated", { subscription });
};
