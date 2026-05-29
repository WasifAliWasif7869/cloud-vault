import type { Document } from "mongoose"
import type { UserModelType } from "./src/db/models/user.model.ts"
import type { AgentDetails } from "express-useragent"

declare global {
  interface SessionType {
    sessionId: string
    user: UserModelType & Omit<UserModelType, keyof Document, "password">
    deviceDetails: AgentDetails
  }
  namespace Express {
    export interface Response {
      unauthorized: (message: string) => void
      badRequest: (message: string) => void
      forbidden: (message: string) => void
      ok: (data: Record<"message", string> & Record<string, unknown>) => void
    }
    export interface Request {
      user: SessionType["user"]
      loggedDeviceDetails: SessionType["deviceDetails"]
    }
  }
}

export {}
