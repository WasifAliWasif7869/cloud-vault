import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/axios";
import type { UserSession } from "@/features/shared/applications/account-settings/hooks/use-get-sessions";

interface SignInSessionsApiResponse extends BaseApiResponse {
  limit: number;
  sessions: UserSession[];
}

export const useSignInSessions = () => {
  return useQuery({
    queryKey: ["auth", "sign-in", "sessions"],
    queryFn: async () => {
      const response = await get<SignInSessionsApiResponse>(
        "/auth/sign-in/sessions",
      );
      return response.data;
    },
    gcTime: 0,
  });
};
