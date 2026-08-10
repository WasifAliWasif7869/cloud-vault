import { post } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

export interface SetupIntentApiResponse extends BaseApiResponse {
  clientSecret: string;
  setupIntentId: string;
  customerId: string;
}

export const useCreateSetupIntent = () => {
  return useMutation({
    mutationFn: async () => {
      const { data } = await post<SetupIntentApiResponse>(
        "/payments/setup-intent",
      );
      return data;
    },
  });
};
