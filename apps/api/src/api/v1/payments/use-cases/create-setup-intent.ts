import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import { createStripeSetupIntent } from "../../../../lib/stripe/stripe.payment-methods.js";

export const createSetupIntent = async (user: AuthUserType) => {
  const customerId = user.subscription?.customerId;
  if (!customerId) {
    throw AppError.badRequest("You do not have a payment method to update");
  }

  const [error, setupIntent] = await tryFn(() => createStripeSetupIntent(customerId));
  if (error || !setupIntent?.client_secret) {
    logger.error({ err: error, customerId }, "Failed to create setup intent");
    throw AppError.internal("Unable to start the payment method update");
  }

  return {
    clientSecret: setupIntent.client_secret,
    setupIntentId: setupIntent.id,
    customerId,
  };
};
