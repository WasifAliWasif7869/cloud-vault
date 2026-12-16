import { get } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";
import type { UserDetail } from "../lib/types";
import { useUserId } from "./use-user-id";

interface UserDetailApiResponse extends BaseApiResponse, UserDetail {}

export const userDetailQueryKey = (userId: string) => [
  ...ADMIN_QUERY_KEY,
  "users",
  "detail",
  userId,
];

export const useUserDetail = () => {
  const userId = useUserId();

  return useQuery({
    queryKey: userDetailQueryKey(userId),
    queryFn: async () => {
      const response = await get<UserDetailApiResponse>(
        `/admin/users/${userId}`,
      );
      return response.data;
    },
  });
};
