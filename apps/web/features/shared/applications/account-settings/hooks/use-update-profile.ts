import { patch } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export interface UpdateProfilePayload {
  name?: string;
  profileImage?: File | string;
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: UpdateProfilePayload) => {
      const formData = new FormData();
      for (const [key, value] of Object.entries(values)) {
        if (value == null) continue;
        formData.append(key, value as string | Blob);
      }
      return patch<BaseApiResponse>("/profile/info", formData);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    },
  });
};
