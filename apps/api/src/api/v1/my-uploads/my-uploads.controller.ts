import { ListObjectsCommand } from "@aws-sdk/client-s3"
import { type Response, type Request } from "express"
import { s3Client } from "../../../lib/storage.js"

export const listMyUploads = async (req: Request, res: Response) => {
  const listCommand = new ListObjectsCommand({ Bucket: "data-nest" })
  const result = await s3Client.send(listCommand)
  console.log(result)
  res.ok({ message: "Listing Done", list: result.Contents ?? [] })
}
