import GoogleDriveModel from "../../../../db/models/google-drive.model.js";

export const getDriveStatus = async ({ userId }: { userId: string }) => {
  const exists = await GoogleDriveModel.findOne({ userId });
  return { driveStatus: !!exists, driveFolderId: exists?.details?.driveRootFolderId ?? null };
};
