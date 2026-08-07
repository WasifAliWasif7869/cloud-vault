import { config } from "../../../../config/index.js";
import { findDriveConnector } from "../../../../db/models/connector.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getUserDriveOAuthClient } from "../../../../lib/google-auth.js";
import { driveCredentialsForConnector } from "../drive.shared.js";

export const createDriveResumableUpload = async ({
  userId,
  name,
  mimeType,
  size,
  parentId,
}: {
  userId: string;
  name: string;
  mimeType: string | null;
  size: number;
  parentId?: string | null;
}) => {
  const connector = await findDriveConnector(userId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");

  const driveRootFolderId = connector.driveRootFolderId;
  if (!driveRootFolderId) throw AppError.badRequest("Google Drive is not connected");
  const targetParentId = parentId || driveRootFolderId;

  const authClient = getUserDriveOAuthClient(driveCredentialsForConnector(connector));
  const res = await authClient.request({
    url: "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable",
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": mimeType ?? "application/octet-stream",
      "X-Upload-Content-Length": String(size),
      Origin: config.frontendBaseUrl,
    },
    data: JSON.stringify({ name, parents: [targetParentId] }),
  });

  const sessionUrl = res.headers.get("location");
  if (!sessionUrl) throw AppError.internal("Failed to create Google Drive upload session");

  return { sessionUrl, parentId: targetParentId };
};
