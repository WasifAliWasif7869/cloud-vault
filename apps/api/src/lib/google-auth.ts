import { OAuth2Client, type GenerateAuthUrlOpts } from "google-auth-library"
import { config } from "../config/index.js"

const createOAuthClient = () =>
  new OAuth2Client({
    clientId: config.google.clientId,
    clientSecret: config.google.clientSecret,
    redirectUri: `${config.baseUrl}/api/v1/auth/google/callback`
  })
const createGoogleDriveClient = () =>
  new OAuth2Client({
    clientId: config.google.clientId,
    clientSecret: config.google.clientSecret,
    redirectUri: `${config.baseUrl}/api/v1/integrations/google-drive/callback`
  })

export const googleOAuthClient = createOAuthClient()

const googleDriveClient = createGoogleDriveClient()

export const createAuthenticatedClient = (
  accessToken: string,
  refreshToken?: string
) => {
  const client = createOAuthClient()
  if (refreshToken !== undefined) {
    client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken
    })
  } else {
    client.setCredentials({ access_token: accessToken })
  }
  return client
}

export const getRedirectUrl = (options?: GenerateAuthUrlOpts): string => {
  return googleOAuthClient.generateAuthUrl({
    scope: ["openid", "email", "profile"],
    response_type: "code",
    redirect_uri: `${config.baseUrl}/api/v1/auth/google/callback`,
    ...options
  })
}

export const getGoogleDriveAuthUrl = () => {
  return googleDriveClient.generateAuthUrl({
    scope: [
      "openid",
      "email",
      "profile",
      "https://www.googleapis.com/auth/drive"
    ],
    response_type: "code",
    access_type: "offline",
    prompt: "consent"
  })
}

export const getGoogleAuthTokens = async (code: string) => {
  try {
    const { tokens } = await googleOAuthClient.getToken(code)
    return tokens
  } catch (err) {
    console.error("Failed to get Google token", err)
    return null
  }
}

export const getGoogleDriveTokens = async (code: string) => {
  try {
    const { tokens } = await googleDriveClient.getToken(code)
    return tokens
  } catch (err) {
    console.error("Failed to get Google Drive tokens", err)
    return null
  }
}

export const verifyAndGetDetails = async (idToken: string) => {
  try {
    const userDetails = await googleOAuthClient.verifyIdToken({
      idToken,
      audience: config.google.clientId
    })
    return userDetails
  } catch (err) {
    console.error("Failed to user details", err)
    return null
  }
}
