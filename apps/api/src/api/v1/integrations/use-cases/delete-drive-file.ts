import { gaxios } from "google-auth-library";
import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { createDriveClientForIntegration } from "../drive.shared.js";

export const deleteDriveFile = async ({ userId, fileId }: { userId: string; fileId: string }) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const drive = createDriveClientForIntegration(integration);
  const [error] = await tryFn(() => drive.files.delete({ fileId }));
  if (!error) return;
  if (error instanceof gaxios.GaxiosError && (error.status === 404 || error.status === 410)) return;
  throw error;
};
