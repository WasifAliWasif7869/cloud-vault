import type { Request, Response } from "express"

export const getUserInfo = async (req: Request, res: Response) => {
  return res.ok({
    message: "Profile Fetched Successfully!!",
    user: req.user
  })
}
