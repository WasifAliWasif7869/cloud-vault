import { google } from "googleapis"
import { googleOAuthClient } from "./auth.js"

googleOAuthClient.setCredentials({
  access_token:
    "REDACTED",
  refresh_token:
    "REDACTED"
})
const googleDriveClient = google.drive({
  version: "v3",
  auth: googleOAuthClient
})

export const getGoogleDriveFiles = async () => {
  const files = await googleDriveClient.files.list({
    fields:
      "nextPageToken, files(sha256Checksum, id, name, mimeType, kind, thumbnailLink, modifiedTime, version, headRevisionId)",
    pageSize: 10
  })
  return files.data
}
