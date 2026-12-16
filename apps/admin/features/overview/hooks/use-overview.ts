import { get } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import type { PlanId } from "@cloudvault/settings";
import { useQuery } from "@tanstack/react-query";

export interface AdminOverview {
  users: {
    total: number;
    new7d: number;
    new30d: number;
    suspended: number;
    admins: number;
  };
  plans: { id: PlanId; name: string; users: number; paying: number }[];
  revenue: { monthly: number; paying: number };
  storage: {
    physicalBytes: number;
    physicalFiles: number;
    userBytes: number;
    userFiles: number;
  };
  processing: { failed: number; inProgress: number };
  driveConnections: number;
  chats: number;
  queues: { active: number; waiting: number; failed: number };
  signupsByDay: { day: string; count: number }[];
}

interface OverviewApiResponse extends BaseApiResponse {
  overview: AdminOverview;
}

export const useOverview = () => {
  return useQuery({
    queryKey: [...ADMIN_QUERY_KEY, "overview"],
    queryFn: async () => {
      const response = await get<OverviewApiResponse>("/admin/overview");
      return response.data.overview;
    },
    refetchInterval: 60_000,
  });
};
