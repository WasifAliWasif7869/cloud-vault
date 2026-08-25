import type { UserModelType } from "./src/db/models/user.model.ts";
import type { GeoLocation } from "./src/lib/geo-location.ts";
import type { DeviceDetails } from "./src/middleware/device.middleware.ts";
import type { TypedSocketServer } from "./src/types/socket.ts";

declare global {
  type AuthUserType = Omit<UserModelType, "_id" | "rootFolderId" | "password"> & {
    _id: string;
    rootFolderId: string;
  };
  interface SessionType {
    userId: string;
    deviceDetails: DeviceDetails;
    geo: GeoLocation | null;
    createdAt: number;
    lastActivityAt: number;
  }
  namespace Express {
    export interface Response {
      badRequest: (message: string) => void;
      unauthorized: (message: string) => void;
      forbidden: (message: string) => void;
      notFound: (message?: string) => void;
      internalServerError: (message?: string) => void;
      ok: (data: Record<"message", string> & Record<string, unknown>) => void;
    }
    export interface Request {
      sessionId: string;
      timezone: string;
      user: AuthUserType;
      deviceDetails: DeviceDetails;
      loggedDeviceDetails: SessionType["deviceDetails"];
      io: TypedSocketServer;
    }
  }
}
