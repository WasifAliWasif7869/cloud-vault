import type { QueryFilter } from "mongoose";
import { ACTIVITY_PAGE_SIZE } from "../../../../config/constants.js";
import ActivityModel, { type ActivityModelType } from "../../../../db/models/activity.model.js";
import type { ListActivityParams } from "../activity.schema.js";
import { serializeActivityForClient } from "../activity.serializer.js";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const listActivity = async (userId: string, params: ListActivityParams) => {
  const filter: QueryFilter<ActivityModelType> = { userId };
  if (params.category && params.category !== "all") filter.category = params.category;
  if (params.search) filter.targetName = { $regex: escapeRegex(params.search), $options: "i" };
  if (params.before) filter.createdAt = { $lt: new Date(params.before) };

  const rows = await ActivityModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(ACTIVITY_PAGE_SIZE + 1)
    .lean();

  const hasMore = rows.length > ACTIVITY_PAGE_SIZE;
  const activities = rows.slice(0, ACTIVITY_PAGE_SIZE).map(serializeActivityForClient);
  const nextCursor = hasMore ? (activities.at(-1)?.createdAt ?? null) : null;

  return { activities, nextCursor };
};
