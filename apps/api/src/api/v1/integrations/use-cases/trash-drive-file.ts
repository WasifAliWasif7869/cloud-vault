import { createDriveClientForConnector, getOwnedDriveConnector } from "../drive.shared.js";

export const trashDriveFile = async ({
  userId,
  connectorId,
  fileId,
}: {
  userId: string;
  connectorId: string;
  fileId: string;
}) => {
  const connector = await getOwnedDriveConnector(userId, connectorId);

  const drive = createDriveClientForConnector(connector);
  const res = await drive.files.update({
    fileId,
    requestBody: { trashed: true },
    fields: "id, trashed",
  });
  return res.data;
};
