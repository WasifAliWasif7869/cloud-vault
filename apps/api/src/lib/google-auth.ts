import { drive } from "@googleapis/drive";
import type { Credentials, OAuth2ClientOptions } from "google-auth-library";
import { google } from "googleapis";
import { config } from "../config/index.js";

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
    console.error("Failed to get Google token", err);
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
  return drive({ version: "v3", auth: getUserDriveOAuthClient({ tokens, onTokensRefresh }) });
};

export const getGoogleDriveTokens = async (code: string) => {
  try {
    const { tokens } = await googleClient.getToken({
      code,
      redirect_uri: REDIRECT_URIS.googleDrive,
    });
    return tokens;
  } catch (err) {
    console.error("Failed to get Google Drive tokens", err);
    return null;
  }
};

export const verifyAndGetDetails = async (idToken: string) => {
  try {
    const userDetails = await googleClient.verifyIdToken({
      idToken,
      audience: config.google.clientId,
    });
    return userDetails;
  } catch (err) {
    console.error("Failed to user details", err);
    return null;
  }
};
