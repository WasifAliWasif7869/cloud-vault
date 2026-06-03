import { post } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import type { IntegrationId } from "./use-list-user-integrations";
import { toast } from "sonner";

export interface GenerateAuthUrlApiResponse extends BaseApiResponse {
  url: string;
}

export const useGenerateAuthUrl = () => {
  return useMutation({
    mutationFn: async (integrationId: IntegrationId) => {
      const response = await post<
        GenerateAuthUrlApiResponse,
        { integrationId: IntegrationId }
      >("/integrations/generate-auth-url", { integrationId });
      return response.data;
    },
    onSuccess: (data) => {
      if (data.url) window.location.href = data.url;
      else toast.error("Unable to connect with now. Please try again");
    },
  });
};
