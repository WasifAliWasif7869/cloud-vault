import type {
  PlanLimits,
  UserLimitOverrides,
} from "@cloudvault/settings";
import type { AdminUser } from "@/features/shared/types/admin";
import type { QuotaKey } from "@/features/shared/lib/limits";

export interface SessionDeviceDetails {
  ip?: string | null;
  ua?: string | null;
  browser?: { name?: string | null; version?: string | null; major?: string | null };
  os?: { name?: string | null; version?: string | null };
  device?: { type?: string | null; vendor?: string | null; model?: string | null };
}

export interface UserSession {
  sessionId: string;
  createdAt: number;
  lastActivityAt: number;
  deviceDetails: SessionDeviceDetails;
  geo: { city: string | null; region: string | null; country: string | null } | null;
}

export interface UserActivity {
  id: string;
  action: string;
  category: string;
  target: { id: string | null; name: string; type: string | null } | null;
  context: { ip: string | null; browser: string | null; os: string | null };
  createdAt: string | null;
}

export interface UserConnector {
  id: string;
  accountEmail: string;
  status: string | null;
  lastSyncedAt: string | null;
}

export interface UserDetail {
  user: AdminUser;
  subscription: {
    customerId: string | null;
    subscriptionId: string | null;
    status: string | null;
    cancelAtPeriodEnd: boolean;
    currentPeriodEnd: number | null;
    card: {
      brand: string | null;
      last4: string | null;
      expMonth: number | null;
      expYear: number | null;
    } | null;
  };
  planLimits: PlanLimits;
  limitOverrides: UserLimitOverrides;
  limits: PlanLimits;
  usageToday: Record<QuotaKey, number>;
  storage: { used: number; total: number; available: number };
  counts: { files: number; folders: number; chats: number; driveConnections: number };
  connectors: UserConnector[];
  sessions: UserSession[];
  activity: UserActivity[];
  tourCompletedAt: string | null;
}
