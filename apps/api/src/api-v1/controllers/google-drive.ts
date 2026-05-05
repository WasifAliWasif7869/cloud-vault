import type { Request, Response } from "express"
import { getGoogleDriveFiles } from "../../utils/google/drive.js"

export const listGoogleDriveFiles = async (req: Request, res: Response) => {
  const files = await getGoogleDriveFiles()
  console.log(files)

  return res.json({
    success: true,
    message: "List fetched successfully",
    files
  })
}
