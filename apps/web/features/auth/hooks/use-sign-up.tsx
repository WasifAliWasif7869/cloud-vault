import { useMutation } from "@tanstack/react-query";
import { post } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { SignUpFormValues } from "../schemas/sign-up.schema";
import { useRouter } from "next/navigation";

export const useSignUp = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: (values: SignUpFormValues) => {
      return post<BaseApiResponse>("/auth/sign-up", values);
    },
    onSuccess: (data) => {
      if (data.status === 200) router.push(ROUTES.DASHBOARD_OVERVIEW);
    },
  });
};
