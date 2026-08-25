import z from "zod";

export const timelineSchema = z.object({
  period: z.enum(["7d", "30d", "90d", "12m"], { error: "period must be one of 7d, 30d, 90d, 12m" }).default("30d"),
});
export type TimelineParams = z.infer<typeof timelineSchema>;
export type TimelinePeriod = TimelineParams["period"];
