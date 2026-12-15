import z from "zod";
import { ACTIVITY_CATEGORIES } from "../../../db/models/activity.model.js";

export const listActivitySchema = z.object({
  category: z
    .enum(["all", ...ACTIVITY_CATEGORIES], {
      error: `category must be one of all, ${ACTIVITY_CATEGORIES.join(", ")}`,
    })
    .optional(),
  search: z.string("search must be a string").optional(),
  before: z.iso.datetime({ error: "before must be an ISO date" }).optional(),
});
export type ListActivityParams = z.infer<typeof listActivitySchema>;
