import { drive } from "@googleapis/drive";
import type { Credentials, OAuth2Client, OAuth2ClientOptions } from "google-auth-library";
import { google } from "googleapis";
import { config } from "../config/index.js";
import { logger } from "../lib/logger.js";

const REDIRECT_URIS = {
  auth: `${config.baseUrl}/api/v1/auth/google/callback`,
  googleDrive: `${config.baseUrl}/api/v1/integrations/google-drive/callback`,
} as const;

const getBaseOauthClient = (options?: OAuth2ClientOptions) => {
  return new google.auth.OAuth2({
    clientId: config.google.clientId,
    clientSecret: config.google.clientSecret,
    ...options,
  });
};

const googleClient = getBaseOauthClient();

export const getRedirectUrl = (): string => {
  return googleClient.generateAuthUrl({
    scope: ["openid", "email", "profile"],
    response_type: "code",
    redirect_uri: REDIRECT_URIS.auth,
  });
};

export const getGoogleDriveAuthUrl = () => {
  return googleClient.generateAuthUrl({
    scope: ["openid", "email", "profile", "https://www.googleapis.com/auth/drive"],
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    redirect_uri: REDIRECT_URIS.googleDrive,
  });
};

export const getGoogleAuthTokens = async (code: string) => {
  try {
    const { tokens } = await googleClient.getToken({
      code,
      redirect_uri: REDIRECT_URIS.auth,
    });
    return tokens;
  } catch (err) {
    logger.error({ err }, "Failed to get Google token");
    return null;
  }
};

export const getUserDriveOAuthClient = ({
  tokens,
  onTokensRefresh,
}: {
  tokens: Credentials;
  onTokensRefresh?: (tokens: Credentials) => void;
}) => {
  const localClient = getBaseOauthClient({
    redirectUri: REDIRECT_URIS.googleDrive,
    credentials: tokens,
  });
  localClient.on("tokens", (tokens) => onTokensRefresh?.(tokens));
  return localClient;
};

export const getUserDriveClient = ({
  tokens,
  onTokensRefresh,
}: {
  tokens: Credentials;
  onTokensRefresh?: (tokens: Credentials) => void;
}) => {
  return drive({
    version: "v3",
    auth: getUserDriveOAuthClient({ tokens, onTokensRefresh }),
  });
};

export const getGoogleDriveTokens = async (code: string) => {
  try {
    const { tokens } = await googleClient.getToken({
      code,
      redirect_uri: REDIRECT_URIS.googleDrive,
    });
    return tokens;
  } catch (err) {
    logger.error({ err }, "Failed to get Google Drive tokens");
    return null;
  }
};

export const batchGetDriveThumbnailLinks = async (authClient: OAuth2Client, fileIds: string[]) => {
  const links = new Map<string, string>();
  if (!fileIds.length) return links;

  const boundary = "batch_drive_thumbnails";
  const requestBody = `${fileIds
    .map(
      (id, index) =>
        `--${boundary}\r\nContent-Type: application/http\r\nContent-ID: <item-${index}>\r\n\r\nGET /drive/v3/files/${id}?fields=id,thumbnailLink\r\n`,
    )
    .join("")}--${boundary}--`;

  const response = await authClient.request<string>({
    url: "https://www.googleapis.com/batch/drive/v3",
    method: "POST",
    headers: { "Content-Type": `multipart/mixed; boundary=${boundary}` },
    data: requestBody,
    responseType: "text",
  });

  const responseContentType = response.headers.get("content-type") ?? "";
  const responseBoundary = /boundary=(?:")?([^";]+)/.exec(responseContentType)?.[1];
  if (!responseBoundary) return links;

  for (const segment of response.data.split(`--${responseBoundary}`)) {
    const start = segment.indexOf("{");
    const end = segment.lastIndexOf("}");
    if (start === -1 || end <= start) continue;
    try {
      const parsed = JSON.parse(segment.slice(start, end + 1)) as {
        id?: string;
        thumbnailLink?: string;
      };
      if (parsed.id && parsed.thumbnailLink) links.set(parsed.id, parsed.thumbnailLink);
    } catch {}
  }

  return links;
};

export const verifyAndGetDetails = async (idToken: string) => {
  try {
    const userDetails = await googleClient.verifyIdToken({
      idToken,
      audience: config.google.clientId,
    });
    return userDetails;
  } catch (err) {
    logger.error({ err }, "Failed to get Google user details");
    return null;
  }
};
