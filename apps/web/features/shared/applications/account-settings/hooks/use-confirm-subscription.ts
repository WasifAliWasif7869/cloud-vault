import { useMutation } from "@tanstack/react-query";
import type { Stripe, StripeElements } from "@stripe/stripe-js";

export const useConfirmSubscription = () => {
  return useMutation({
    mutationFn: async ({
      stripe,
      elements,
    }: {
      stripe: Stripe;
      elements: StripeElements;
    }) => {
      const { error } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });
      if (error) {
        throw new Error(
          error.message ?? "The payment could not be completed. Try again.",
        );
      }
    },
  });
};
