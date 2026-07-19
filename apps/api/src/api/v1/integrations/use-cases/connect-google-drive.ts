import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getGoogleDriveTokens, getUserDriveClient } from "../../../../lib/google-auth.js";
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
  await GoogleDriveModel.findOneAndUpdate(
    { userId },
    {
      $set: {
        "details.accessToken": tokens.access_token!,
        "details.refreshToken": tokens.refresh_token!,
        "details.driveRootFolderId": driveRootFolderId,
        "details.expiryDate": tokens.expiry_date!,
        "details.syncActive": true,
        "details.errorMessage": null,
      },
    },
    { upsert: true },
  );
  await driveFullSycQueue.add("fullSyncQueue", { userId });
};
