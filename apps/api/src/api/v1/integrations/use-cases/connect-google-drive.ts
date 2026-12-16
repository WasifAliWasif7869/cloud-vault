import ConnectorModel, { DRIVE_CONNECTOR_TYPE } from "../../../../db/models/connector.model.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getGoogleDriveTokens, getUserDriveClient, verifyAndGetDetails } from "../../../../lib/google-auth.js";
import { assertFeatureEnabled, getUserLimits } from "../../../../lib/limits/index.js";
import { driveFullSycQueue } from "../queues/drive-full-sync.js";

const assertCanConnectDrive = async (userId: string, accountEmail: string) => {
  assertFeatureEnabled("googleDrive");
  const [user, existing, connected] = await Promise.all([
    UserModel.findById(userId).select("subscription limitOverrides").lean(),
    ConnectorModel.exists({ userId, type: DRIVE_CONNECTOR_TYPE, accountEmail }),
    ConnectorModel.countDocuments({ userId, type: DRIVE_CONNECTOR_TYPE }),
  ]);
  if (!user || existing) return;
  const { driveConnections } = getUserLimits(user);
  if (connected >= driveConnections) {
    throw AppError.forbidden(
      driveConnections === 0
        ? "Google Drive isn't included in your plan. Upgrade to connect an account."
        : `Your plan allows ${driveConnections} Google Drive ${driveConnections === 1 ? "account" : "accounts"}. Disconnect one or upgrade to add more.`,
    );
  }
};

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

  await assertCanConnectDrive(userId, accountEmail);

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
