import type { ConnectorModelType, ConnectorStatus } from "../../../db/models/connector.model.js";

type LeanConnector = ConnectorModelType & { _id: unknown };

export const serializeConnectorForClient = (connector: LeanConnector) => ({
  connectorId: String(connector._id),
  name: connector.name,
  accountEmail: connector.accountEmail,
  type: connector.type,
  status: connector.status as ConnectorStatus,
  errorCode: connector.errorCode ?? null,
  errorMessage: connector.errorMessage ?? null,
  requiresReauth: connector.status === "error",
  rootFolderId: connector.rootFolderId ?? null,
  lastSyncedAt: connector.lastSyncedAt ?? null,
  createdAt: (connector as { createdAt?: Date }).createdAt ?? null,
});

export type ClientConnector = ReturnType<typeof serializeConnectorForClient>;
