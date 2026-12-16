import { get } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";
import type { AdminSettings } from "../types/settings";

interface AdminSettingsApiResponse extends BaseApiResponse, AdminSettings {}

export const ADMIN_SETTINGS_QUERY_KEY = [...ADMIN_QUERY_KEY, "settings"];

export const useAdminSettings = () => {
  return useQuery({
    queryKey: ADMIN_SETTINGS_QUERY_KEY,
    queryFn: async () => {
      const { data } = await get<AdminSettingsApiResponse>("/admin/settings");
      return {
        settings: data.settings,
        version: data.version,
        updatedAt: data.updatedAt,
        updatedBy: data.updatedBy,
        defaults: data.defaults,
        notificationCategories: data.notificationCategories,
        notificationEvents: data.notificationEvents,
        chatProviders: data.chatProviders,
      } satisfies AdminSettings;
    },
  });
};
