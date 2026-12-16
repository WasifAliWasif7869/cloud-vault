import { get } from "@/lib/axios";
import { DEFAULT_SETTINGS, type PublicSettings } from "@cloudvault/settings";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface GetPublicSettingsApiResponse extends BaseApiResponse {
  settings: PublicSettings;
}

export const PUBLIC_SETTINGS_QUERY_KEY = ["settings", "public"];

export const usePublicSettings = () => {
  return useQuery({
    queryKey: PUBLIC_SETTINGS_QUERY_KEY,
    queryFn: async () => {
      const response =
        await get<GetPublicSettingsApiResponse>("/settings/public");
      return response.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
};

export const useFeatureFlags = () => {
  const { data } = usePublicSettings();
  return data?.settings.features ?? DEFAULT_SETTINGS.features;
};
