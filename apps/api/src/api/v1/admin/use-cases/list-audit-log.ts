import type { QueryFilter } from "mongoose";
import AdminAuditLogModel, { type AdminAuditLogModelType } from "../../../../db/models/admin-audit-log.model.js";
import type { ListAuditLogParams } from "../admin.schema.js";

export const listAuditLog = async ({ targetType, targetId, page, pageSize }: ListAuditLogParams) => {
  const filter: QueryFilter<AdminAuditLogModelType> = {};
  if (targetType) filter.targetType = targetType;
  if (targetId) filter.targetId = targetId;

  const [entries, total] = await Promise.all([
    AdminAuditLogModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    AdminAuditLogModel.countDocuments(filter),
  ]);

  return {
    entries: entries.map((entry) => ({
      id: entry._id.toString(),
      adminEmail: entry.adminEmail,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId,
      targetLabel: entry.targetLabel,
      summary: entry.summary,
      details: entry.details,
      createdAt: entry.createdAt,
    })),
    total,
    page,
    pageSize,
  };
};
