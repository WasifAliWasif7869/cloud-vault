import { post } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import { AxiosResponse } from "axios";

interface LoginWithGoogleApiResponse {
  success: boolean;
  message: string;
  url: string;
}

export default function useContinueWithGoogle() {
  return useMutation<AxiosResponse<LoginWithGoogleApiResponse>>({
    mutationFn: () => {
      return post("/auth/google/login");
    },
    onSuccess: ({ data }) => {
      window.location.href = data.url;
    },
  });
}
