import type { badgeVariants } from "@cloudvault/ui/components/badge";
import type { FileCategory } from "@/features/analytics/lib/analytics";
import type { IconChipProps } from "@/components/shared/icon-chip";
import { isAxiosError } from "axios";
import type { VariantProps } from "class-variance-authority";

export type ConnectorStatus = "syncing" | "active" | "warning" | "error";

export type ConnectorErrorCode =
  | "invalid_grant"
  | "token_expired"
  | "insufficient_permissions"
  | "sync_failed";

export interface Connector {
  connectorId: string;
  name: string;
  accountEmail: string;
  type: "GoogleDrive";
  status: ConnectorStatus;
  errorCode: ConnectorErrorCode | null;
  errorMessage: string | null;
  requiresReauth: boolean;
  rootFolderId: string;
  lastSyncedAt: string | null;
  createdAt: string;
}

export interface ConnectorStats {
  connectorId: string;
  lastSyncedAt: string | null;
  totals: { files: number; folders: number; bytes: number };
  sync: {
    synced: number;
    syncing: number;
    failed: number;
    unsupported: number;
    processing: number;
  };
  categories: { category: FileCategory; files: number; bytes: number }[];
}

export const connectorStatsQueryKey = (connectorId: string) => [
  "connector-stats",
  connectorId,
];

export const CONNECTORS_QUERY_KEY = ["connectors"];

export const CONNECTOR_STATUS: Record<
  ConnectorStatus,
  {
    label: string;
    badge: VariantProps<typeof badgeVariants>["variant"];
    tone: IconChipProps["tone"];
    dot: string;
  }
> = {
  syncing: {
    label: "Syncing",
    badge: "info",
    tone: "info",
    dot: "bg-info animate-pulse",
  },
  active: {
    label: "Connected",
    badge: "success",
    tone: "success",
    dot: "bg-success",
  },
  warning: {
    label: "Sync failed",
    badge: "warning",
    tone: "warning",
    dot: "bg-warning",
  },
  error: {
    label: "Reconnect needed",
    badge: "destructive",
    tone: "destructive",
    dot: "bg-destructive",
  },
};

export const needsAttention = (connector: Connector) =>
  connector.status === "warning" || connector.status === "error";

export const getConnectorsStatus = (connectors: Connector[]) => {
  if (connectors.some((connector) => connector.status === "error"))
    return "error";
  if (connectors.some((connector) => connector.status === "warning"))
    return "warning";
  if (connectors.some((connector) => connector.status === "syncing"))
    return "syncing";
  return "active";
};

export const isConnectorGone = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;
