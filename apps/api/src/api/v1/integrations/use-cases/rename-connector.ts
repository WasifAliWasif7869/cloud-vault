import { getOwnedDriveConnector } from "../drive.shared.js";
import { serializeConnectorForClient } from "../integrations.serializer.js";

export const renameDriveConnector = async ({
  userId,
  connectorId,
  name,
}: {
  userId: string;
  connectorId: string;
  name: string;
}) => {
  const connector = await getOwnedDriveConnector(userId, connectorId);
  connector.name = name;
  await connector.save();
  return serializeConnectorForClient(connector.toObject());
};
