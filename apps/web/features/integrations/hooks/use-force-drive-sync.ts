import { post } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export const useForceDriveSync = () => {
  return useMutation({
    mutationFn: async () => {
      const response = await post<BaseApiResponse>(
        "/integrations/force-drive-sync",
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
    },
  });
};
