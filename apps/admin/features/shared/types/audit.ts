import type { PaginatedResponse } from "./admin";

export const AUDIT_TARGET_TYPES = [
  "user",
  "settings",
  "queue",
  "file",
  "broadcast",
  "session",
] as const;
export type AuditTargetType = (typeof AUDIT_TARGET_TYPES)[number];

export interface SettingsChange {
  path: string;
  from: unknown;
  to: unknown;
}

export interface AuditEntry {
  id: string;
  adminEmail: string;
  action: string;
  targetType: AuditTargetType;
  targetId: string | null;
  targetLabel: string | null;
  summary: string;
  details: unknown;
  createdAt: string;
}

export interface AuditLogApiResponse extends PaginatedResponse {
  entries: AuditEntry[];
}
