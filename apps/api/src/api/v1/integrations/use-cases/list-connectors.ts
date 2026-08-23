import { findDriveConnectors } from "../../../../db/models/connector.model.js";
import { serializeConnectorForClient } from "../integrations.serializer.js";

export const listDriveConnectors = async (userId: string) => {
  const connectors = await findDriveConnectors(userId).sort({ createdAt: 1 }).lean();
  return connectors.map((connector) => serializeConnectorForClient(connector));
};
