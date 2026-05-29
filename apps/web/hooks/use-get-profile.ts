import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface User {
  _id: string;
  name: string;
  email: string;
  isVerified: boolean;
  provider: string | null;
  providerUserId: string | null;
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
