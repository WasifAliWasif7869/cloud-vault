import { post } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

interface LoginWithGoogleApiResponse {
  success: boolean;
  message: string;
  url: string;
}

export default function useContinueWithGoogle() {
  return useMutation({
    mutationFn: () => {
      return post<LoginWithGoogleApiResponse>("/auth/google/login");
    },
    onSuccess: ({ data }) => {
      window.location.href = data.url;
    },
  });
}
