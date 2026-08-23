import { DRIVE_FOLDER_MIME_TYPE } from "../../../../config/constants.js";
import { createDriveClientForConnector, getOwnedDriveConnector } from "../drive.shared.js";

export const createDriveFolder = async ({
  userId,
  connectorId,
  name,
  parentId,
}: {
  userId: string;
  connectorId: string;
  name: string;
  parentId: string;
}) => {
  const connector = await getOwnedDriveConnector(userId, connectorId);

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
