import { DRIVE_FOLDER_MIME_TYPE } from "../../../../config/constants.js";
import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveClientForIntegration } from "../drive.shared.js";

export const createDriveFolder = async ({
  userId,
  name,
  parentId,
}: {
  userId: string;
  name: string;
  parentId: string;
}) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const drive = createDriveClientForIntegration(integration);
  const res = await drive.files.create({
    requestBody: {
      name,
      mimeType: DRIVE_FOLDER_MIME_TYPE,
      parents: [parentId],
    },
    fields: "id, name, mimeType, parents, webViewLink",
  });
  return res.data;
};
