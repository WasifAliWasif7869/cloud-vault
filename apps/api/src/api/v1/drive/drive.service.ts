import { createAuthenticatedClient } from "../../../lib/google-auth.js"

import { google } from "googleapis"
import type { OAuth2Client } from "google-auth-library"

const FILE_FIELDS =
  "nextPageToken, files(sha256Checksum, id, name, mimeType, kind, thumbnailLink, modifiedTime, version, headRevisionId)"

export const listDriveFiles = async (auth: OAuth2Client) => {
  const drive = google.drive({ version: "v3", auth })
  const { data } = await drive.files.list({ fields: FILE_FIELDS, pageSize: 10 })
  return data
}

export const getDriveFiles = async (
  accessToken: string,
  refreshToken?: string
) => {
  const auth = createAuthenticatedClient(accessToken, refreshToken)
  return listDriveFiles(auth)
}
