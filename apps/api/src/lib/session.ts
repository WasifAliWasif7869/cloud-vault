import crypto from "node:crypto"
import { config } from "../config/index.js"
export const generateSessionId = (userId: string) => {
  return crypto
    .createHmac("sha-256", config.cookieParserSecret)
    .update(userId)
    .digest("hex")
}
