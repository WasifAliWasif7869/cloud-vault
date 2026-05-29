import { useMutation } from "@tanstack/react-query";
import { post } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { SignInFormValues } from "../schemas/sign-in.schema";
import { useRouter } from "next/navigation";

export const useLogin = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: (values: SignInFormValues) => {
      return post<BaseApiResponse>("/auth/sign-in", values);
    },
    onSuccess: (data) => {
      if (data.status === 200) router.push(ROUTES.DASHBOARD_OVERVIEW);
    },
  });
};
