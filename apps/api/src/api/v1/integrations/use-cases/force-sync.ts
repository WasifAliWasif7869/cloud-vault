import { tryFn } from "../../../../lib/global-functions.js";
import { createDriveClientForConnector, getOwnedDriveConnector, renewDriveWatch } from "../drive.shared.js";
import { driveDeltaSyncQueue } from "../queues/drive-delta-sync.js";

export const forceSyncDriveForUser = async (userId: string, connectorId: string) => {
  const connector = await getOwnedDriveConnector(userId, connectorId);

  await driveDeltaSyncQueue.add("forceDeltaSync", { connectorId: connector.id as string });

  const drive = createDriveClientForConnector(connector);
  const [err] = await tryFn(() => renewDriveWatch(drive, connector));
  if (err) throw err;
};
