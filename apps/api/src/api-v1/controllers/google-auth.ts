import type { Request, Response } from "express"
import { getRedirectUrl, getToken } from "../../utils/google/auth.js"

const FRONTEND_BASE_URL = process.env.FRONTEND_BASE_URL

export const logInWithGoogle = async (req: Request, res: Response) => {
  const url = getRedirectUrl()
  return res.redirect(url)
}

export const googleAuthCallback = async (req: Request, res: Response) => {
  const { code } = req.query as { code: string }
  if (!code) return res.json({ success: false, message: "Invalid Payload" })
  const tokens = await getToken(code)
  if (!tokens) return res.json({ success: false, message: "Invalid Payload" })
  console.log(tokens)

  res.cookie("token", Math.random())
  return res.redirect(`${FRONTEND_BASE_URL}/`)
}
