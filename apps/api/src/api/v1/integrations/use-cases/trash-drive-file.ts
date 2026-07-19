import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveClientForIntegration } from "../drive.shared.js";

export const trashDriveFile = async ({ userId, fileId }: { userId: string; fileId: string }) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const drive = createDriveClientForIntegration(integration);
  const res = await drive.files.update({
    fileId,
    requestBody: { trashed: true },
    fields: "id, trashed",
  });
  return res.data;
};
