import { NOTIFICATION_TONES_FOR_BROADCAST, SETTINGS_SECTIONS, userLimitOverridesSchema } from "@cloudvault/settings";
import { z } from "zod";
import { ADMIN_AUDIT_TARGETS } from "../../../db/models/admin-audit-log.model.js";
import { USER_ROLES } from "../../../db/models/user.model.js";
import { ADMIN_QUEUE_NAMES } from "./admin.shared.js";

const page = z.coerce.number().int().min(1).default(1);
const pageSize = z.coerce.number().int().min(1).max(100).default(25);

export const verifyAdminCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { error: "Enter the 6-digit code" }),
});
export type VerifyAdminCodeParams = z.infer<typeof verifyAdminCodeSchema>;

export const listUsersSchema = z.object({
  q: z.string().trim().max(200).optional(),
  plan: z.enum(["free", "pro", "premium"]).optional(),
  status: z.enum(["active", "suspended"]).optional(),
  role: z.enum(USER_ROLES).optional(),
  page,
  pageSize,
});
export type ListUsersParams = z.infer<typeof listUsersSchema>;

export const updateUserSchema = z.object({
  role: z.enum(USER_ROLES).optional(),
  limitOverrides: userLimitOverridesSchema.optional(),
});
export type UpdateUserParams = z.infer<typeof updateUserSchema>;

export const suspendUserSchema = z.object({
  reason: z.string().trim().min(1, { error: "Give a reason" }).max(500),
});
export type SuspendUserParams = z.infer<typeof suspendUserSchema>;

export const updateSettingsSchema = z.object({
  section: z.enum(SETTINGS_SECTIONS),
  value: z.unknown(),
});
export type UpdateSettingsParams = z.infer<typeof updateSettingsSchema>;

export const listJobsSchema = z.object({
  state: z.enum(["failed", "active", "waiting", "delayed", "completed"]).default("failed"),
  page,
  pageSize,
});
export type ListJobsParams = z.infer<typeof listJobsSchema>;

export const queueNameSchema = z.enum(ADMIN_QUEUE_NAMES);

export const broadcastSchema = z.object({
  title: z.string().trim().min(1, { error: "Add a title" }).max(120),
  message: z.string().trim().min(1, { error: "Write a message" }).max(1000),
  tone: z.enum(NOTIFICATION_TONES_FOR_BROADCAST),
  audience: z.enum(["all", "free", "pro", "premium"]),
});
export type BroadcastParams = z.infer<typeof broadcastSchema>;

export const listAuditLogSchema = z.object({
  targetType: z.enum(ADMIN_AUDIT_TARGETS).optional(),
  targetId: z.string().trim().max(64).optional(),
  page,
  pageSize,
});
export type ListAuditLogParams = z.infer<typeof listAuditLogSchema>;
