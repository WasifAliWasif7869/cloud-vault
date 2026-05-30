import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patch } from "@/lib/axios";
import type { ProfileFormValues } from "../schemas/profile.schema";

export type UpdateProfilePayload = Partial<ProfileFormValues> & {
  otp?: string;
};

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
