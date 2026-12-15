import type { Request, Response } from "express";
import type { ListActivityParams } from "./activity.schema.js";
import { listActivity } from "./use-cases/list-activity.js";

export const listMyActivity = async (req: Request, res: Response) => {
  const { activities, nextCursor } = await listActivity(req.user._id, req.body as ListActivityParams);
  return res.ok({ message: "Activity Fetched Successfully!!", activities, nextCursor });
};
