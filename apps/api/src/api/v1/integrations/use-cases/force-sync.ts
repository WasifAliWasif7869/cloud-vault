import { findDriveConnector } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { createDriveClientForConnector, renewDriveWatch } from "../drive.shared.js";
import { driveDeltaSyncQueue } from "../queues/drive-delta-sync.js";

export const forceSyncDriveForUser = async (userId: string) => {
  const connector = await findDriveConnector(userId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");

  await driveDeltaSyncQueue.add("forceDeltaSync", { userId });

  const drive = createDriveClientForConnector(connector);
  const [err] = await tryFn(() => renewDriveWatch(drive, connector, userId));
  if (err) throw err;
};
