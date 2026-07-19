import { gaxios } from "google-auth-library";
import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { getUserDriveOAuthClient } from "../../../../lib/google-auth.js";
import { driveCredentialsForIntegration } from "../drive.shared.js";

export const cancelDriveResumableUpload = async ({ userId, sessionUrl }: { userId: string; sessionUrl: string }) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const authClient = getUserDriveOAuthClient(driveCredentialsForIntegration(integration));
  const [err] = await tryFn(() =>
    authClient.request({
      url: sessionUrl,
      method: "DELETE",
      headers: { "Content-Length": "0" },
    }),
  );
  if (err instanceof gaxios.GaxiosError && err.status === 499) return;
  if (err) throw err;
};
