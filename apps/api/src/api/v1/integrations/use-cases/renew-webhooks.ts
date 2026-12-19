import ConnectorModel, { DRIVE_CONNECTOR_TYPE } from "../../../../db/models/connector.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import { createDriveClientForConnector, renewDriveWatch } from "../drive.shared.js";

export const renewAllDriveWebhooks = async () => {
  const connectors = await ConnectorModel.find({
    type: DRIVE_CONNECTOR_TYPE,
    "webhook.id": { $exists: true, $ne: null },
  });

  for (const connector of connectors) {
    const drive = createDriveClientForConnector(connector);
    const [err] = await tryFn(() => renewDriveWatch(drive, connector));
    if (err) logger.error({ err, connectorId: connector.id }, "Failed to renew webhook");
  }
};
