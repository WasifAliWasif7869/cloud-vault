import crypto from "node:crypto"
import { config } from "../config/index.js"
import { OTP_LENGTH } from "../config/constants.js"
export const generateSessionId = (userId: string) => {
  const randomBytes = crypto.randomBytes(8)
  return crypto
    .createHmac("sha-256", config.cookieParserSecret)
    .update(userId)
    .update(randomBytes)
    .digest("hex")
}

export const generateOTP = (length: number = OTP_LENGTH) => {
  let otp = ""
  for (let index = 0; index < length; index++) {
    otp += crypto.randomInt(0, 10)
  }
  return otp
}
