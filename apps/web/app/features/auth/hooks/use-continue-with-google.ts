import { get } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

export default function useContinueWithGoogle() {
  return useMutation({
    mutationFn: () => {
      return get("/auth/google/login");
    },
  });
}
