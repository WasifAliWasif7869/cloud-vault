import { userLimitOverridesSchema } from "@cloudvault/settings";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { resetDailyUsage } from "../../../../lib/limits/index.js";
import { logger } from "../../../../lib/logger.js";
import { checkStorageAlert } from "../../../../lib/notifications/storage-alert.js";
import { revokeAllRedisSessions } from "../../../../redis/auth-session.js";
import { invalidateCachedUser } from "../../../../redis/user-cache.js";
import { releaseContainer } from "../../../../services/rbi-engine/container-manager.js";
import { emitSessionsRevoked, socketEmitter } from "../../../../types/socket.js";
import { purgeUserAccount } from "../../profile/use-cases/delete-account.js";
import type { UpdateUserParams } from "../admin.schema.js";

const findTarget = async (userId: string) => {
  const user = await UserModel.findById(userId).select("name email role suspendedAt limitOverrides").lean();
  if (!user) throw AppError.notFound("User not found");
  return user;
};

const assertNotSelf = (adminId: string, userId: string, message: string) => {
  if (adminId === userId) throw AppError.badRequest(message);
};

const signOutEverywhere = async (userId: string) => {
  const revoked = (await revokeAllRedisSessions(userId, "")) ?? [];
  emitSessionsRevoked(userId, revoked);
  return revoked.length;
};

const refreshUser = async (userId: string) => {
  await invalidateCachedUser(userId);
  socketEmitter.to(userId).emit("settings-updated", { version: Date.now() });
};

export const updateUser = async (adminId: string, userId: string, { role, limitOverrides }: UpdateUserParams) => {
  const user = await findTarget(userId);
  const changes: Record<string, unknown> = {};

  if (role && role !== (user.role ?? "user")) {
    assertNotSelf(adminId, userId, "You can't change your own role");
    changes.role = role;
  }
  if (limitOverrides) {
    const cleaned = Object.fromEntries(Object.entries(limitOverrides).filter(([, value]) => value !== undefined));
    changes.limitOverrides = userLimitOverridesSchema.parse(cleaned);
  }
  if (!Object.keys(changes).length) return { user, changes };

  await UserModel.updateOne({ _id: userId }, { $set: changes });
  await refreshUser(userId);
  if (changes.limitOverrides) await checkStorageAlert(userId);
  return { user, changes };
};

export const suspendUser = async (adminId: string, userId: string, reason: string) => {
  assertNotSelf(adminId, userId, "You can't suspend your own account");
  const user = await findTarget(userId);
  if (user.suspendedAt) throw AppError.badRequest("This account is already suspended");

  await UserModel.updateOne({ _id: userId }, { $set: { suspendedAt: new Date(), suspendedReason: reason } });
  await invalidateCachedUser(userId);
  const [browserError] = await tryFn(() => releaseContainer(userId));
  if (browserError) logger.error({ err: browserError, userId }, "Failed to stop browser for suspended user");
  const sessions = await signOutEverywhere(userId);
  return { user, sessions };
};

export const unsuspendUser = async (userId: string) => {
  const user = await findTarget(userId);
  if (!user.suspendedAt) throw AppError.badRequest("This account isn't suspended");
  await UserModel.updateOne({ _id: userId }, { $set: { suspendedAt: null, suspendedReason: null } });
  await invalidateCachedUser(userId);
  return { user };
};

export const signOutUser = async (adminId: string, userId: string) => {
  assertNotSelf(adminId, userId, "Sign out your own devices from Account Settings instead");
  const user = await findTarget(userId);
  const sessions = await signOutEverywhere(userId);
  return { user, sessions };
};

export const resetUserUsage = async (userId: string) => {
  const user = await findTarget(userId);
  await resetDailyUsage(userId);
  await refreshUser(userId);
  return { user };
};

export const deleteUser = async (adminId: string, userId: string) => {
  assertNotSelf(adminId, userId, "Delete your own account from Account Settings instead");
  const user = await findTarget(userId);
  if (user.role === "admin") throw AppError.badRequest("Remove this person's admin role before deleting the account");
  await purgeUserAccount(userId);
  return { user };
};
