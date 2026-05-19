import type { Request, Response } from "express"
import { getDriveFiles } from "./drive.service.js"

export const listFilesHandler = async (req: Request, res: Response): Promise<void> => {
  const authHeader = req.headers.authorization
  const accessToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined

  if (!accessToken) {
    res.status(401).json({ success: false, message: "Unauthorized" })
    return
  }

  const files = await getDriveFiles(accessToken)
  res.json({ success: true, message: "List fetched successfully", files })
}
