import mongoose, { type InferRawDocType } from "mongoose";

export const ADMIN_AUDIT_TARGETS = ["user", "settings", "queue", "file", "broadcast", "session"] as const;
export type AdminAuditTarget = (typeof ADMIN_AUDIT_TARGETS)[number];

const adminAuditLogConfig = {
  adminId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
  adminEmail: { type: String, required: true },
  action: { type: String, required: true },
  targetType: { type: String, enum: ADMIN_AUDIT_TARGETS, required: true },
  targetId: { type: String, required: false, default: null },
  targetLabel: { type: String, required: false, default: null },
  summary: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed, required: false, default: null },
  ip: { type: String, required: false, default: null },
} as const;

export type AdminAuditLogModelType = InferRawDocType<typeof adminAuditLogConfig> & {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
};

const AdminAuditLogSchema = new mongoose.Schema(adminAuditLogConfig, {
  timestamps: { createdAt: true, updatedAt: false },
  collection: "admin_audit_logs",
});

AdminAuditLogSchema.index({ createdAt: -1 });
AdminAuditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });

const AdminAuditLogModel =
  (mongoose.models.AdminAuditLog as mongoose.Model<AdminAuditLogModelType>) ||
  mongoose.model<AdminAuditLogModelType>("AdminAuditLog", AdminAuditLogSchema);

export default AdminAuditLogModel;
