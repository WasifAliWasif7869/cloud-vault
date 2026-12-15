import { gaxios } from "google-auth-library";
import { tryFn } from "../../../../lib/global-functions.js";
import { createDriveClientForConnector, getOwnedDriveConnector } from "../drive.shared.js";

export const deleteDriveFile = async ({
  userId,
  connectorId,
  fileId,
}: {
  userId: string;
  connectorId: string;
  fileId: string;
}) => {
  const connector = await getOwnedDriveConnector(userId, connectorId);

  const drive = createDriveClientForConnector(connector);
  const [error] = await tryFn(() => drive.files.delete({ fileId }));
  if (!error) return;
  if (error instanceof gaxios.GaxiosError && (error.status === 404 || error.status === 410)) return;
  throw error;
};
