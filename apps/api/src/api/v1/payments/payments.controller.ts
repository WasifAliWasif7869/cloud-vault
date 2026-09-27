import type { Request, Response } from "express";
import { recordActivity } from "../activity/activity.shared.js";
import type {
  CancelSubscriptionPayload,
  CreateSubscriptionPayload,
  PreviewSubscriptionChangePayload,
} from "./payments.schema.js";
import { cancelSubscription } from "./use-cases/cancel-subscription.js";
import { createSetupIntent } from "./use-cases/create-setup-intent.js";
import { createSubscription } from "./use-cases/create-subscription.js";
import { previewSubscriptionChange } from "./use-cases/preview-subscription-change.js";
import { resumeSubscription } from "./use-cases/resume-subscription.js";

export const previewPlanChange = async (req: Request, res: Response) => {
  const { plan } = req.body as PreviewSubscriptionChangePayload;
  const preview = await previewSubscriptionChange({ user: req.user, plan });
  return res.ok({
    message: "Subscription Preview Generated Successfully",
    ...preview,
  });
};

export const subscribeToPlan = async (req: Request, res: Response) => {
  const { plan } = req.body as CreateSubscriptionPayload;
  const subscription = await createSubscription({ user: req.user, plan });
  await recordActivity(req, { action: "billing.subscribed", metadata: { plan } });
  return res.ok({
    message: "Subscription Created Successfully",
    ...subscription,
  });
};

export const createPaymentSetupIntent = async (req: Request, res: Response) => {
  const setupIntent = await createSetupIntent(req.user);
  return res.ok({
    message: "Payment Method Setup Created Successfully",
    ...setupIntent,
  });
};

export const cancelUserSubscription = async (req: Request, res: Response) => {
  const { expireOn } = req.body as CancelSubscriptionPayload;
  const subscription = await cancelSubscription({ user: req.user, expireOn });
  await recordActivity(req, { action: "billing.subscription_cancelled", metadata: { expireOn } });
  return res.ok({
    message: expireOn === "now" ? "Subscription Cancelled Successfully" : "Subscription Will Not Renew",
    subscription,
  });
};

export const resumeUserSubscription = async (req: Request, res: Response) => {
  const subscription = await resumeSubscription(req.user);
  await recordActivity(req, { action: "billing.subscription_resumed" });
  return res.ok({
    message: "Subscription Resumed Successfully",
    subscription,
  });
};
