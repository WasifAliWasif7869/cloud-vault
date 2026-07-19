import type { Server } from "socket.io";

export interface ServerToClientEvents {
  "processing-error": (data: { videoId: string; message: string }) => void;
}

export interface ClientToServerEvents {
  "todo-remove-it": () => void;
}

export type TypedSocketServer = Server<ClientToServerEvents, ServerToClientEvents>;
