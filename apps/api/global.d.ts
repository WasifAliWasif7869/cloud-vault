import type mongoose from "mongoose";
import type { Document } from "mongoose";
import type { UserModelType } from "./src/db/models/user.model.ts";
import type { GeoLocation } from "./src/lib/geo-location.ts";
import type { DeviceDetails } from "./src/middleware/device.middleware.ts";
import type { TypedSocketServer } from "./src/types/socket.ts";

declare global {
  interface SessionType {
    sessionId: string;
    user: UserModelType &
      Omit<UserModelType, keyof Document | "password" | "_id" | "parentDirectoryId"> & {
        _id: string | mongoose.Types.ObjectId;
        parentDirectoryId: string | mongoose.Types.ObjectId;
      };
    deviceDetails: DeviceDetails;
    geo: GeoLocation | null;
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
      user: SessionType["user"];
      deviceDetails: DeviceDetails;
      loggedDeviceDetails: SessionType["deviceDetails"];
      io: TypedSocketServer;
    }
  }
}

export {};
