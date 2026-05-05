import { type GenerateAuthUrlOpts, OAuth2Client } from "google-auth-library"

export const googleOAuthClient = new OAuth2Client({
  clientId: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  redirectUri: `${process.env.BASE_URL}/api/v1/auth/google/callback`
})

export const getRedirectUrl = (options?: GenerateAuthUrlOpts) => {
  const url = googleOAuthClient.generateAuthUrl({
    scope: [
      "https://www.googleapis.com/auth/drive",
      "openid",
      "email",
      "profile"
    ],
    access_type: "offline",
    prompt: "consent",
    response_type: "code",
    ...options
  })
  return url
}

export const getToken = async (code: string) => {
  try {
    const { tokens } = await googleOAuthClient.getToken(code)
    return tokens
  } catch (err) {
    console.log(err)
    return null
  }
}

// {
//   access_token: 'REDACTED',
//   refresh_token: 'REDACTED',
//   scope: 'https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile openid',
//   token_type: 'Bearer',
//   id_token: 'REDACTED',
//   refresh_token_expires_in: 604799,
//   expiry_date: 1777918797971
// }
