import type { Request, Response } from "express";
import type {
  CancelSubscriptionPayload,
  CreateSubscriptionPayload,
} from "./payments.schema.js";
import { cancelSubscription } from "./use-cases/cancel-subscription.js";
import { createSubscription } from "./use-cases/create-subscription.js";
import { resumeSubscription } from "./use-cases/resume-subscription.js";

export const subscribeToPlan = async (req: Request, res: Response) => {
  const { plan } = req.body as CreateSubscriptionPayload;
  const subscription = await createSubscription({ user: req.user, plan });
  return res.ok({
    message: "Subscription Created Successfully",
    ...subscription,
  });
};

export const cancelUserSubscription = async (req: Request, res: Response) => {
  const { expireOn } = req.body as CancelSubscriptionPayload;
  const subscription = await cancelSubscription({ user: req.user, expireOn });
  return res.ok({
    message:
      expireOn === "now"
        ? "Subscription Cancelled Successfully"
        : "Subscription Will Not Renew",
    subscription,
  });
};

export const resumeUserSubscription = async (req: Request, res: Response) => {
  const subscription = await resumeSubscription(req.user);
  return res.ok({
    message: "Subscription Resumed Successfully",
    subscription,
  });
};
