import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import z from "zod";
import { CHAT_ACTIVITY_LIMIT } from "../../../../config/constants.js";
import ActivityModel, { ACTIVITY_CATEGORIES, type ActivityModelType } from "../../../../db/models/activity.model.js";
import { defineChatTool } from "../chat-tools.shared.js";

export const recentActivityTool = defineChatTool({
  name: "get_recent_activity",
  description:
    "Get the user's most recent account activity: uploads, edits, moves, deletions, sign-ins, security changes, Google Drive syncs and billing events. Use it for questions like 'what did I upload recently?' or 'when did I last sign in?'.",
  status: "Checking your recent activity…",
  schema: z.object({
    category: z.enum(["all", ...ACTIVITY_CATEGORIES]).default("all"),
  }),
  run: async ({ category }, { user, timezone }) => {
    const activities = await ActivityModel.find({
      userId: user._id,
      ...(category === "all" ? {} : { category }),
    })
      .sort({ createdAt: -1 })
      .limit(CHAT_ACTIVITY_LIMIT)
      .lean<(ActivityModelType & { createdAt: Date })[]>();
    if (!activities.length) return { content: "No activity recorded yet." };

    const lines = activities.map(({ createdAt, action, targetName, browser, os }) =>
      [
        format(new TZDate(createdAt, timezone), "MMM d, yyyy h:mm a"),
        action,
        targetName,
        [browser, os].filter(Boolean).join(" on "),
      ]
        .filter(Boolean)
        .join(" — "),
    );
    return { content: `Most recent first (${timezone}):\n${lines.join("\n")}` };
  },
});
