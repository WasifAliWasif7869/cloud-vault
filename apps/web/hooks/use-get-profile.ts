import { get } from "@/lib/axios";
import type { PlanId, PlanLimits } from "@cloudvault/settings";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type Stripe from "stripe";

export interface PaymentMethodCard {
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
}

export interface Subscription {
  id: PlanId;
  name: string;
  price: number;
  billingPeriod: string;
  totalStorageBytes: number;
  usage: number;
  customerId: string | null;
  subscriptionId: string | null;
  status: Stripe.Subscription.Status | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: number | null;
  card: PaymentMethodCard | null;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  provider: string | null;
  providerUserId: string | null;
  profileImage: string | null;
  rootFolderId: string;
  role: "user" | "admin";
  limits: PlanLimits;
  subscription: Subscription;
  tourCompletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GetProfileApiResponse extends BaseApiResponse {
  user: User;
}

export const useGetProfile = () => {
  return useQuery({
    queryKey: ["profile", "info"],
    queryFn: async () => {
      const response = await get<GetProfileApiResponse>("/profile/info");
      return response.data;
    },
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  });
};
