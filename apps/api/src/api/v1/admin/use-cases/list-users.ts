import type { QueryFilter } from "mongoose";
import UserModel, { type UserModelType } from "../../../../db/models/user.model.js";
import type { ListUsersParams } from "../admin.schema.js";
import { serializeAdminUser } from "../admin.serializer.js";
import { escapeRegex } from "../admin.shared.js";

export const listUsers = async ({ q, plan, status, role, page, pageSize }: ListUsersParams) => {
  const filter: QueryFilter<UserModelType> = {};
  if (q) {
    const pattern = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: pattern }, { email: pattern }];
  }
  if (plan) filter["subscription.id"] = plan;
  if (status === "suspended") filter.suspendedAt = { $ne: null };
  if (status === "active") filter.suspendedAt = null;
  if (role === "admin") filter.role = "admin";
  if (role === "user") filter.role = { $ne: "admin" };

  const [users, total] = await Promise.all([
    UserModel.find(filter)
      .select("name email profileImage role suspendedAt suspendedReason provider subscription createdAt")
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    UserModel.countDocuments(filter),
  ]);

  return { users: users.map(serializeAdminUser), total, page, pageSize };
};
