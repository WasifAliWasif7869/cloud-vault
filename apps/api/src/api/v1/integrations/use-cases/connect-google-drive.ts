import ConnectorModel, { DRIVE_CONNECTOR_TYPE } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getGoogleDriveTokens, getUserDriveClient, verifyAndGetDetails } from "../../../../lib/google-auth.js";
import { DRIVE_CONNECTOR_DEFAULT_NAME } from "../drive.shared.js";
import { driveFullSycQueue } from "../queues/drive-full-sync.js";

export const connectGoogleDrive = async (userId: string, code?: string) => {
  if (!code) {
    throw AppError.badRequest("Invalid Code");
  }
  const tokens = await getGoogleDriveTokens(code);
  if (!tokens) {
    throw AppError.badRequest("Invalid Code");
  }
  const driveClient = getUserDriveClient({ tokens });
  const driveResponse = await driveClient.files.get({
    fileId: "root",
  });
  const driveRootFolderId = driveResponse.data.id;

  if (!driveRootFolderId) {
    throw AppError.badRequest("Drive Root folder id not found");
  }

  const accountEmail = tokens.id_token ? (await verifyAndGetDetails(tokens.id_token))?.getPayload()?.email : undefined;

  await ConnectorModel.findOneAndUpdate(
    { userId, type: DRIVE_CONNECTOR_TYPE },
    {
      $set: {
        name: accountEmail || DRIVE_CONNECTOR_DEFAULT_NAME,
        accessToken: tokens.access_token!,
        refreshToken: tokens.refresh_token!,
        driveRootFolderId,
        expiryDate: tokens.expiry_date!,
        status: "syncing",
        errorCode: null,
        errorMessage: null,
      },
    },
    { upsert: true },
  );
  await driveFullSycQueue.add("fullSyncQueue", { userId });
};
