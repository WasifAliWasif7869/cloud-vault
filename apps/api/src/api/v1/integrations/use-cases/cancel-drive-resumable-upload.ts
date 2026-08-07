import { gaxios } from "google-auth-library";
import { findDriveConnector } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { getUserDriveOAuthClient } from "../../../../lib/google-auth.js";
import { driveCredentialsForConnector } from "../drive.shared.js";

export const cancelDriveResumableUpload = async ({ userId, sessionUrl }: { userId: string; sessionUrl: string }) => {
  const connector = await findDriveConnector(userId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");

  const authClient = getUserDriveOAuthClient(driveCredentialsForConnector(connector));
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
