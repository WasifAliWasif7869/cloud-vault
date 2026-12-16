import { Emitter } from "@socket.io/redis-emitter";
import type { DefaultEventsMap, Server, Socket } from "socket.io";
import type { ClientActivity } from "../api/v1/activity/activity.serializer.js";
import type { ClientDocument } from "../api/v1/documents/documents.serializer.js";
import type { ClientNotification } from "../api/v1/notifications/notifications.serializer.js";
import type { ClientSession } from "../api/v1/profile/profile.serializer.js";
import { redisClient } from "../redis/index.js";
export interface ThumbnailGeneratedPayload {
  documentId: string;
  thumbnail: string | null;
  meta?: Record<string, unknown>;
}

export interface SubscriptionUpdatedPayload {
  subscription: AuthUserType["subscription"];
}

export interface BrowserTransferPayload {
  transferId: string;
  name: string;
  loaded: number;
  total: number;
  status: "transferring" | "saved" | "exist" | "cancelled" | "failed";
  documentId?: string;
  error?: string;
}

export interface ProcessingProgressPayload {
  documentIds: string[];
  progress: number;
}

export type NotificationPayload = ClientNotification;

export interface ZipPlanProgressPayload {
  requestId: string;
  checkedFiles: number;
  totalFiles: number;
  checkedBytes: number;
  totalBytes: number;
}

export interface ServerToClientEvents {
  "settings-updated": (data: { version: number }) => void;
  "zip-plan-progress": (data: ZipPlanProgressPayload) => void;
  "browser-transfer": (data: BrowserTransferPayload) => void;
  "processing-progress": (data: ProcessingProgressPayload) => void;
  "thumbnail-generated": (data: ThumbnailGeneratedPayload) => void;
  "documents-deleted": (data: { documentIds: string[] }) => void;
  "documents-added": (data: { documentIds: string[] }) => void;
  "documents-updated": (data: { documents: ClientDocument[] }) => void;
  "subscription-updated": (data: SubscriptionUpdatedPayload) => void;
  "session-added": (data: { session: ClientSession }) => void;
  "sessions-revoked": (data: { sessionIds: string[] }) => void;
  "activity-added": (data: { activity: ClientActivity }) => void;
  "drive-sync-updated": (data: { connectorId: string }) => void;
  notification: (data: NotificationPayload) => void;
  "notifications-changed": () => void;
}

export interface ClientToServerEvents {
  "todo-remove-it": () => void;
}

export interface SocketData {
  user: AuthUserType;
  sessionId: string;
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

export const emitProcessingProgress = (userId: string, data: ProcessingProgressPayload) => {
  if (!data.documentIds.length) return;
  socketEmitter.to(userId).emit("processing-progress", data);
};

export const emitSubscriptionUpdated = (userId: string, subscription: AuthUserType["subscription"]) => {
  socketEmitter.to(userId).emit("subscription-updated", { subscription });
};

export const emitSessionAdded = (userId: string, session: ClientSession) => {
  socketEmitter.to(userId).emit("session-added", { session });
};

export const emitSessionsRevoked = (userId: string, sessionIds: string[]) => {
  if (!sessionIds.length) return;
  socketEmitter.to(userId).emit("sessions-revoked", { sessionIds });
};

export const emitBrowserTransfer = (userId: string, data: BrowserTransferPayload) => {
  socketEmitter.to(userId).emit("browser-transfer", data);
};

export const emitActivityAdded = (userId: string, activity: ClientActivity) => {
  socketEmitter.to(userId).emit("activity-added", { activity });
};

export const emitZipPlanProgress = (userId: string, data: ZipPlanProgressPayload) => {
  socketEmitter.to(userId).emit("zip-plan-progress", data);
};

export const emitDriveSyncUpdated = (userId: string, connectorId: string) => {
  socketEmitter.to(userId).emit("drive-sync-updated", { connectorId });
};

export const emitNotification = (userId: string, notification: NotificationPayload) => {
  socketEmitter.to(userId).emit("notification", notification);
};

export const emitNotificationsChanged = (userId: string) => {
  socketEmitter.to(userId).emit("notifications-changed");
};
