import { DRIVE_FOLDER_MIME_TYPE } from "../../../../config/constants.js";
import { findDriveConnector } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveClientForConnector } from "../drive.shared.js";

export const createDriveFolder = async ({
  userId,
  name,
  parentId,
}: {
  userId: string;
  name: string;
  parentId: string;
}) => {
  const connector = await findDriveConnector(userId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");

  const drive = createDriveClientForConnector(connector);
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
