import crypto from "node:crypto"
import { config } from "../config/index.js"
export const generateSessionId = (userId: string) => {
  const randomBytes = crypto.randomBytes(8)
  return crypto
    .createHmac("sha-256", config.cookieParserSecret)
    .update(userId)
    .update(randomBytes)
    .digest("hex")
}
