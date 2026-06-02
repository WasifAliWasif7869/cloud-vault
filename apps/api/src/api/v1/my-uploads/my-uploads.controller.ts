import { ListObjectsCommand } from "@aws-sdk/client-s3";
import type { Request, Response } from "express";
import { s3Client } from "../../../lib/storage.js";

export const listMyUploads = async (_req: Request, res: Response) => {
  const listCommand = new ListObjectsCommand({ Bucket: "data-nest" });
  const result = await s3Client.send(listCommand);
  res.ok({ message: "Listing Done", list: result.Contents ?? [] });
};
