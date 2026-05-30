import type { Request, Response } from "express"
import {
  PROVIDERS,
  SESSION_EXPIRY_TIME,
  SESSION_ID_COOKIE_KEY
} from "../../../config/constants.js"
import { config } from "../../../config/index.js"
import userModel, { type UserModelType } from "../../../db/models/user.model.js"
import {
  getRedirectUrl,
  getToken,
  verifyAndGetDetails
} from "../../../lib/google-auth.js"
import { generateSessionId } from "../../../lib/session.js"
import { signInSchema, signUpSchema } from "./auth.schemas.js"
import bcrypt from "bcrypt"
import { createRedisSession } from "../../../redis/auth-session.js"
import type { AgentDetails } from "express-useragent"
import { PLANS } from "../../../config/plans.js"

export const googleLoginHandler = (_req: Request, res: Response): void => {
  const url = getRedirectUrl()
  res.json({ success: true, message: "URL generated successfully!", url })
}

export const googleLoginCallbackHandler = async (
  req: Request,
  res: Response
) => {
  const { code } = req.query as { code?: string }
  if (!code) {
    return res.badRequest("Missing authorization code")
  }

  const tokens = await getToken(code)
  if (!tokens?.id_token) {
    return res.unauthorized("Failed to exchange authorization code")
  }

  const userInfo = (await verifyAndGetDetails(tokens.id_token))?.getPayload()
  if (!userInfo?.email) {
    return res.unauthorized("Failed to exchange authorization code")
  }

  const newUserObj: Partial<UserModelType> = {
    name: userInfo.name || "",
    email: userInfo?.email,
    providerUserId: userInfo.sub,
    provider: PROVIDERS.GOOGLE,
    isVerified: userInfo.email_verified ?? false,
    profileImage: userInfo.picture ?? null,
    subscription: PLANS.FREE
  }
  const user = await userModel.findOneAndUpdate(
    { email: userInfo.email },
    { $setOnInsert: newUserObj },
    { upsert: true, new: true }
  )
  const sessionId = generateSessionId(user?.id || "")
  const plainUserObject = user.toObject()
  delete plainUserObject.password
  delete plainUserObject.tokens
  await createRedisSession({
    sessionId,
    user: plainUserObject,
    deviceDetails: req.useragent as AgentDetails
  })

  res.cookie(SESSION_ID_COOKIE_KEY, sessionId, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: SESSION_EXPIRY_TIME
  })
  res.redirect(`${config.frontendBaseUrl}/`)
}

export const signInHandler = async (req: Request, res: Response) => {
  const { data: values, success, error } = signInSchema.safeParse(req.body)
  if (!success) {
    const errorMessage = error.issues[0]?.message || "Invalid Payload"
    return res.badRequest(`Bad Request: ${errorMessage}`)
  }
  const user = await userModel.findOne({
    email: values.email
  })
  if (!user) {
    return res.badRequest("Invalid Credentials")
  }
  const isValidPassword = await bcrypt.compare(
    values.password,
    user.password || ""
  )
  if (!isValidPassword) {
    return res.badRequest("Invalid Credentials")
  }
  const sessionId = generateSessionId(user?.id || "")
  const plainUserObject = user.toObject()
  delete plainUserObject.password
  delete plainUserObject.tokens
  await createRedisSession({
    sessionId,
    user: plainUserObject,
    deviceDetails: req.useragent as AgentDetails
  })

  res.cookie(SESSION_ID_COOKIE_KEY, sessionId, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: SESSION_EXPIRY_TIME
  })
  return res.ok({ message: "Sign in Successfully" })
}

export const signUpHandler = async (req: Request, res: Response) => {
  const { data: values, success, error } = signUpSchema.safeParse(req.body)
  if (!success) {
    const errorMessage = error.issues[0]?.message || "Invalid Payload"
    return res.badRequest(`Bad Request: ${errorMessage}`)
  }
  const alreadyExists = await userModel.exists({ email: values.email })
  if (alreadyExists) {
    return res.badRequest("User with this email already exists")
  }
  const newUser = await userModel.create({
    ...values,
    subscription: PLANS.FREE
  })
  const sessionId = generateSessionId(newUser?.id || "")
  const plainUserObject = newUser.toObject()
  delete plainUserObject.password
  delete plainUserObject.tokens
  await createRedisSession({
    sessionId,
    user: plainUserObject,
    deviceDetails: req.useragent as AgentDetails
  })
  res.cookie(SESSION_ID_COOKIE_KEY, sessionId, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: SESSION_EXPIRY_TIME
  })
  return res.ok({ message: "Sign up Successfully" })
}
