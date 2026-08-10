import { useMutation } from "@tanstack/react-query";
import type { Stripe, StripeElements } from "@stripe/stripe-js";

export const useConfirmPaymentMethod = () => {
  return useMutation({
    mutationFn: async ({
      stripe,
      elements,
    }: {
      stripe: Stripe;
      elements: StripeElements;
    }) => {
      const { error } = await stripe.confirmSetup({
        elements,
        redirect: "if_required",
      });
      if (error) {
        throw new Error(
          error.message ?? "The payment method could not be saved. Try again.",
        );
      }
    },
  });
};
