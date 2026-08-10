import { post } from "@/lib/axios";
import type { PaidPlanKey, PlanId } from "@/lib/plans";
import { useMutation } from "@tanstack/react-query";

export interface PreviewPlan {
  id: PlanId;
  name: string;
  priceId: string | null;
  price: number;
  billingPeriod: string;
  totalStorageBytes: number;
  used: number;
  features: string[];
}

export interface PreviewLine {
  description: string;
  amount: number;
  isProration: boolean;
  periodStart: number;
  periodEnd: number;
}

export interface PreviewSubscriptionApiResponse extends BaseApiResponse {
  currentPlan: PreviewPlan;
  plan: PreviewPlan;
  isProrated: boolean;
  currency: string;
  subtotal: number;
  total: number;
  amountDue: number;
  prorationCredit: number;
  prorationCharge: number;
  creditBalanceApplied: number;
  remainingCreditBalance: number;
  requiresPayment: boolean;
  nextBillingDate: number;
  lines: PreviewLine[];
}

export const usePreviewSubscription = () => {
  return useMutation({
    mutationFn: async (plan: PaidPlanKey) => {
      const { data } = await post<
        PreviewSubscriptionApiResponse,
        { plan: PaidPlanKey }
      >("/payments/preview", { plan });
      return data;
    },
  });
};
