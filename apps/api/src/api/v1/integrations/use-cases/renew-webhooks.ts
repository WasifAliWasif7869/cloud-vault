import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { createDriveClientForIntegration, renewDriveWatch } from "../drive.shared.js";

export const renewAllDriveWebhooks = async () => {
  const integrations = await GoogleDriveModel.find({
    "details.webhook.id": { $exists: true, $ne: null },
  });

  for (const integration of integrations) {
    const userId = integration.userId.toString();
    const drive = createDriveClientForIntegration(integration);
    const [err] = await tryFn(() => renewDriveWatch(drive, integration, userId));
    if (err) console.error(`Failed to renew webhook for user ${userId}:`, err);
  }
};
