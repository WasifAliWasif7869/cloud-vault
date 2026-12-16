import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FILES_QUERY_KEY } from "./use-admin-files";

export const useRetryFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { documentId: string; userId: string }) =>
      post<BaseApiResponse>("/admin/files/retry", payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: FILES_QUERY_KEY });
    },
  });
};
