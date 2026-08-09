import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { createStripeSetupIntent } from "../../../../lib/stripe/stripe.payment-methods.js";

export const createSetupIntent = async (user: SessionType["user"]) => {
  const customerId = user.subscription?.customerId;
  if (!customerId) {
    throw AppError.badRequest("You do not have a payment method to update");
  }

  const [error, setupIntent] = await tryFn(() => createStripeSetupIntent(customerId));
  if (error || !setupIntent?.client_secret) {
    console.error(error);
    throw AppError.internal("Unable to start the payment method update");
  }

  return {
    clientSecret: setupIntent.client_secret,
    setupIntentId: setupIntent.id,
    customerId,
  };
};
