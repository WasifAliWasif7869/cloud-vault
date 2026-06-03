import type { Request, Response } from "express";
import { listUploads } from "./my-uploads.service.js";

export const listMyUploads = async (_req: Request, res: Response) => {
  const list = await listUploads();
  res.ok({ message: "Listing Done", list });
};
