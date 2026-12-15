import type { Session } from "./src/session.ts";

declare global {
  namespace Express {
    export interface Request {
      ownerId: string;
      session: Session;
    }
  }
}
