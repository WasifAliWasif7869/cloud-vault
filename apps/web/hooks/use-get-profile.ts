import { get } from "@/lib/axios";
import type { PlanId } from "@/lib/plans";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface Subscription {
  id: PlanId;
  name: string;
  price: number;
  billingPeriod: string;
  storageBytes: number;
  usage: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  provider: string | null;
  providerUserId: string | null;
  profileImage: string | null;
  parentDirectoryId: string;
  subscription: Subscription;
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
