import { STORAGE_USAGE_QUERY_KEY } from "@/hooks/use-get-storage-usage";
import { USAGE_QUERY_KEY } from "@/hooks/use-get-usage";
import { PUBLIC_SETTINGS_QUERY_KEY } from "@/hooks/use-public-settings";
import { useSocketEvent } from "@/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";

export const useSettingsUpdatedEvents = () => {
  const queryClient = useQueryClient();

  useSocketEvent("settings-updated", async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: PUBLIC_SETTINGS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ["profile", "info"] }),
      queryClient.invalidateQueries({ queryKey: USAGE_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: STORAGE_USAGE_QUERY_KEY }),
    ]);
  });
};
