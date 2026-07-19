import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { createDriveClientForIntegration, renewDriveWatch } from "../drive.shared.js";
import { driveDeltaSyncQueue } from "../queues/drive-delta-sync.js";

export const forceSyncDriveForUser = async (userId: string) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  await driveDeltaSyncQueue.add("forceDeltaSync", { userId });

  const drive = createDriveClientForIntegration(integration);
  const [err] = await tryFn(() => renewDriveWatch(drive, integration, userId));
  if (err) throw err;
};
