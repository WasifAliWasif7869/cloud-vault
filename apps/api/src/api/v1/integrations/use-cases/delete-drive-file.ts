import { gaxios } from "google-auth-library";
import { findDriveConnector } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { createDriveClientForConnector } from "../drive.shared.js";

export const deleteDriveFile = async ({ userId, fileId }: { userId: string; fileId: string }) => {
  const connector = await findDriveConnector(userId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");

  const drive = createDriveClientForConnector(connector);
  const [error] = await tryFn(() => drive.files.delete({ fileId }));
  if (!error) return;
  if (error instanceof gaxios.GaxiosError && (error.status === 404 || error.status === 410)) return;
  throw error;
};
