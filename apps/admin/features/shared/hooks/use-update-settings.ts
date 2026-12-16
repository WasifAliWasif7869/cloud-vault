import { put } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { describeChanges } from "../lib/settings";
import type {
  UpdateSettingsApiResponse,
  UpdateSettingsPayload,
} from "../types/settings";
import { ADMIN_SETTINGS_QUERY_KEY } from "./use-admin-settings";

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateSettingsPayload) => {
      const response = await put<UpdateSettingsApiResponse>(
        "/admin/settings",
        payload,
      );
      return response.data;
    },
    onSuccess: async ({ message, changes }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ADMIN_SETTINGS_QUERY_KEY }),
        queryClient.invalidateQueries({
          queryKey: [...ADMIN_QUERY_KEY, "audit-log"],
        }),
      ]);
      if (changes.length === 0) toast.info(message);
      else toast.success(message, { description: describeChanges(changes) });
    },
  });
};
