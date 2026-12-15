import { gaxios } from "google-auth-library";
import { tryFn } from "../../../../lib/global-functions.js";
import { getUserDriveOAuthClient } from "../../../../lib/google-auth.js";
import { driveCredentialsForConnector, getOwnedDriveConnector } from "../drive.shared.js";

export const cancelDriveResumableUpload = async ({
  userId,
  connectorId,
  sessionUrl,
}: {
  userId: string;
  connectorId: string;
  sessionUrl: string;
}) => {
  const connector = await getOwnedDriveConnector(userId, connectorId);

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
