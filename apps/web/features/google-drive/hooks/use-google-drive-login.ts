import { get } from "@/lib/axios";
import { openOAuthPopup } from "@/lib/oauth-popup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export const useGoogleDriveLogin = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      const { data } = await get<BaseApiResponse & { url: string }>(
        "/integrations/google-drive-auth",
      );
      await openOAuthPopup({
        url: data.url,
        name: "google-drive-connect",
        provider: "Google Drive connection",
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["drive-status"] });
      router.refresh();
    },
  });
};
