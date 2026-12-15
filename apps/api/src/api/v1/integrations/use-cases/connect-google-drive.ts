import ConnectorModel, { DRIVE_CONNECTOR_TYPE } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getGoogleDriveTokens, getUserDriveClient, verifyAndGetDetails } from "../../../../lib/google-auth.js";
import { driveFullSycQueue } from "../queues/drive-full-sync.js";

export const connectGoogleDrive = async (userId: string, code?: string) => {
  if (!code) {
    throw AppError.badRequest("Invalid Code");
  }
  const tokens = await getGoogleDriveTokens(code);
  if (!tokens) {
    throw AppError.badRequest("Invalid Code");
  }

  const accountEmail = tokens.id_token ? (await verifyAndGetDetails(tokens.id_token))?.getPayload()?.email : undefined;
  if (!accountEmail) {
    throw AppError.badRequest("Could not read the Google account email. Please reconnect and grant access.");
  }

  const driveClient = getUserDriveClient({ tokens });
  const driveResponse = await driveClient.files.get({
    fileId: "root",
  });
  const rootFolderId = driveResponse.data.id;

  if (!rootFolderId) {
    throw AppError.badRequest("Drive Root folder id not found");
  }

  const connector = await ConnectorModel.findOneAndUpdate(
    { userId, type: DRIVE_CONNECTOR_TYPE, accountEmail },
    {
      $set: {
        accessToken: tokens.access_token!,
        refreshToken: tokens.refresh_token!,
        rootFolderId,
        expiryDate: tokens.expiry_date!,
        status: "syncing",
        errorCode: null,
        errorMessage: null,
      },
      $setOnInsert: { userId, type: DRIVE_CONNECTOR_TYPE, accountEmail, name: accountEmail },
    },
    { upsert: true, new: true },
  );

  await driveFullSycQueue.add("fullSyncQueue", { connectorId: connector.id as string });
  return connector;
};
