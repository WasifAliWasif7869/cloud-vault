import { findDriveConnector } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveClientForConnector } from "../drive.shared.js";

export const trashDriveFile = async ({ userId, fileId }: { userId: string; fileId: string }) => {
  const connector = await findDriveConnector(userId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");

  const drive = createDriveClientForConnector(connector);
  const res = await drive.files.update({
    fileId,
    requestBody: { trashed: true },
    fields: "id, trashed",
  });
  return res.data;
};
