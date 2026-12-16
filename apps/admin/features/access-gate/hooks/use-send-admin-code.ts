import { post } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

export const useSendAdminCode = () => {
  return useMutation({
    mutationFn: () => post<BaseApiResponse>("/admin/session/code"),
  });
};
