import type { Request, Response } from "express";
import { listDocuments } from "./documents.service.js";

export const listMyDocuments = async (_req: Request, res: Response) => {
  const list = await listDocuments();
  res.ok({ message: "Listing Done", list });
};
