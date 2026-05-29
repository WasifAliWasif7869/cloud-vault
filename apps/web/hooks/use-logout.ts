import { post } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export const useLogout = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: () => {
      return post<BaseApiResponse>("/profile/logout");
    },
    onSuccess: (data) => {
      if (data.status === 200) router.push(ROUTES.AUTH_SIGN_IN);
    },
  });
};
