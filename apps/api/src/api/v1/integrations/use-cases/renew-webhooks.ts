import ConnectorModel, { DRIVE_CONNECTOR_TYPE } from "../../../../db/models/connector.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { createDriveClientForConnector, renewDriveWatch } from "../drive.shared.js";

export const renewAllDriveWebhooks = async () => {
  const connectors = await ConnectorModel.find({
    type: DRIVE_CONNECTOR_TYPE,
    "webhook.id": { $exists: true, $ne: null },
  });

  for (const connector of connectors) {
    const userId = connector.userId.toString();
    const drive = createDriveClientForConnector(connector);
    const [err] = await tryFn(() => renewDriveWatch(drive, connector, userId));
    if (err) console.error(`Failed to renew webhook for user ${userId}:`, err);
  }
};
