import z from "zod";
import { PAID_PLAN_KEYS } from "../../../config/plans.js";

const EXPIRE_ON = ["now", "endOfPeriod"] as const;
export type ExpireOn = (typeof EXPIRE_ON)[number];

export const createSubscriptionSchema = z.object({
  plan: z.enum(PAID_PLAN_KEYS, {
    error: `plan must be one of ${PAID_PLAN_KEYS.join(", ")}`,
  }),
});
export type CreateSubscriptionPayload = z.infer<typeof createSubscriptionSchema>;

export const previewSubscriptionChangeSchema = z.object({
  plan: z.enum(PAID_PLAN_KEYS, {
    error: `plan must be one of ${PAID_PLAN_KEYS.join(", ")}`,
  }),
});
export type PreviewSubscriptionChangePayload = z.infer<typeof previewSubscriptionChangeSchema>;

export const cancelSubscriptionSchema = z.object({
  expireOn: z.enum(EXPIRE_ON, {
    error: `expireOn must be one of ${EXPIRE_ON.join(", ")}`,
  }),
});
export type CancelSubscriptionPayload = z.infer<typeof cancelSubscriptionSchema>;
