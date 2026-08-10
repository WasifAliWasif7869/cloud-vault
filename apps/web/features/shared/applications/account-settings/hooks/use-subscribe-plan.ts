import { post } from "@/lib/axios";
import type { Subscription } from "@/hooks/use-get-profile";
import type { PaidPlanKey } from "@/lib/plans";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type Stripe from "stripe";

export interface SubscribeApiResponse extends BaseApiResponse {
  subscription: Subscription;
  clientSecret: string | null;
  requiresPayment: boolean;
  amountDue: number;
  invoiceStatus: Stripe.Invoice.Status | null;
  subscriptionId: string;
  customerId: string;
  status: Stripe.Subscription.Status;
}

export const useSubscribePlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (plan: PaidPlanKey) => {
      const { data } = await post<SubscribeApiResponse, { plan: PaidPlanKey }>(
        "/payments/subscribe",
        { plan },
      );
      return data;
    },
    onSuccess: async (data) => {
      if (data.requiresPayment) return;

      await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    },
  });
};
