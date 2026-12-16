import type { UserModelType } from "../../../db/models/user.model.js";

type AdminUserSource = Pick<
  UserModelType,
  "name" | "email" | "profileImage" | "role" | "suspendedAt" | "suspendedReason" | "provider" | "subscription"
> & { _id: { toString(): string }; createdAt?: Date };

export const serializeAdminUser = (user: AdminUserSource) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  profileImage: user.profileImage,
  role: user.role ?? "user",
  provider: user.provider ?? "password",
  plan: { id: user.subscription.id, name: user.subscription.name, status: user.subscription.status },
  suspendedAt: user.suspendedAt ?? null,
  suspendedReason: user.suspendedReason ?? null,
  createdAt: user.createdAt ?? null,
});

export type AdminUser = ReturnType<typeof serializeAdminUser>;
