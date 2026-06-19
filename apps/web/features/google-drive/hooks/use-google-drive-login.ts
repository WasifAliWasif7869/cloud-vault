import { get } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

export const useGoogleDriveLogin = () => {
  const [isLoading, setIsLoading] = useState(false)
  const queryClient = useQueryClient()
  const router = useRouter()
  const query = useMutation({
    mutationFn: () =>
      get<BaseApiResponse & { url: string }>("/integrations/google-drive-auth"),
    onMutate: () => {
      setIsLoading(true)
    },
    onError: () => setIsLoading(false),
    onSuccess: ({ data }) => {
      if (data.url) {
        window.open(data.url, "popup", "width=400,height=400");
        const messageListener = async (e: MessageEvent<string>) => {
          if (e.origin !== window.location.origin) return;
          if (e.data === "OK") {
            await queryClient.invalidateQueries({ queryKey: ['drive-status'] })
            setIsLoading(false);
            router.refresh();
            window.removeEventListener("message", messageListener);
          }
        };
        window.addEventListener("message", messageListener);
      }
    }
  });

  return { ...query, isLoading }
};
