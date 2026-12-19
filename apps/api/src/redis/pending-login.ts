import { OTP_EXPIRY_TIME, PENDING_LOGIN_EXPIRY_TIME } from "../config/constants.js";
import { redisClient } from "./index.js";

const MAX_CODE_ATTEMPTS = 5;

export type PendingLogin = {
  userId: string;
  method: "password" | "google";
  verified: boolean;
};

const loginKey = (pendingLoginId: string) => `pending-login:${pendingLoginId}`;
const codeKey = (pendingLoginId: string) => `pending-login-code:${pendingLoginId}`;
const attemptsKey = (pendingLoginId: string) => `pending-login-attempts:${pendingLoginId}`;

export const storePendingLogin = (pendingLoginId: string, login: PendingLogin) =>
  redisClient.set(loginKey(pendingLoginId), JSON.stringify(login), {
    expiration: { type: "PX", value: PENDING_LOGIN_EXPIRY_TIME },
  });

export const getPendingLogin = async (pendingLoginId: string) => {
  const login = await redisClient.get(loginKey(pendingLoginId));
  return login ? (JSON.parse(login) as PendingLogin) : null;
};

export const markPendingLoginVerified = (pendingLoginId: string, login: PendingLogin) =>
  redisClient.set(loginKey(pendingLoginId), JSON.stringify({ ...login, verified: true }), { expiration: "KEEPTTL" });

export const claimPendingLogin = async (pendingLoginId: string) =>
  (await redisClient.del(loginKey(pendingLoginId))) === 1;

export const deletePendingLogin = (pendingLoginId: string) =>
  redisClient.del([loginKey(pendingLoginId), codeKey(pendingLoginId), attemptsKey(pendingLoginId)]);

export const storePendingLoginCode = async (pendingLoginId: string, code: string) => {
  await redisClient
    .multi()
    .set(codeKey(pendingLoginId), code, { expiration: { type: "PX", value: OTP_EXPIRY_TIME } })
    .del(attemptsKey(pendingLoginId))
    .exec();
};

export const consumePendingLoginCode = async (pendingLoginId: string, code: string) => {
  const attempts = await redisClient.incr(attemptsKey(pendingLoginId));
  if (attempts === 1) await redisClient.pExpire(attemptsKey(pendingLoginId), OTP_EXPIRY_TIME);
  if (attempts > MAX_CODE_ATTEMPTS) return "locked" as const;

  const stored = await redisClient.get(codeKey(pendingLoginId));
  if (!stored || stored !== code) return "invalid" as const;

  await redisClient.del([codeKey(pendingLoginId), attemptsKey(pendingLoginId)]);
  return "valid" as const;
};
