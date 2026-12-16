import { get } from "@/lib/axios";
import { ADMIN_SESSION_QUERY_KEY } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

export interface AdminSession {
  user: {
    id: string;
    name: string;
    email: string;
    profileImage: string | null;
  };
  verified: boolean;
}

interface AdminSessionApiResponse extends BaseApiResponse, AdminSession {}

export const useAdminSession = () => {
  return useQuery({
    queryKey: ADMIN_SESSION_QUERY_KEY,
    queryFn: async () => {
      const response = await get<AdminSessionApiResponse>("/admin/session");
      const { user, verified } = response.data;
      return { user, verified } satisfies AdminSession;
    },
    staleTime: Infinity,
    retry: false,
  });
};
