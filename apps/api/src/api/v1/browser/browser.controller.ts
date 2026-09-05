import type { Request, Response } from "express";
import type { ConnectBrowserParams } from "./browser.schema.js";
import { connectBrowserSession } from "./use-cases/connect-browser-session.js";

export const connectToBrowser = async (req: Request, res: Response) => {
  const { sdp } = req.body as ConnectBrowserParams;
  const answer = await connectBrowserSession(sdp);
  return res.ok({ message: "Browser Session Connected Successfully!!", sdp: answer });
};
