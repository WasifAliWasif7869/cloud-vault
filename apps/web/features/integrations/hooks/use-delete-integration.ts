import { del } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { IntegrationId } from "./use-list-user-integrations";

export const useDeleteIntegration = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (integrationId: IntegrationId) => {
      const response = await del<BaseApiResponse>(
        "/integrations/delete-user-integration",
        { data: { integrationId } },
      );
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["integrations", "list-user-integrations"],
      });
    },
  });
};
