import { useMutation } from "@tanstack/react-query";
import { post } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { SignUpFormValues } from "../schemas/sign-up.schema";
import { useRouter } from "next/navigation";

export type SignUpPayload = SignUpFormValues & { otp: string };

export const useSignUp = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: (values: SignUpPayload) => {
      return post<BaseApiResponse, SignUpPayload>("/auth/sign-up", values);
    },
    onSuccess: (data) => {
      if (data.status === 200) router.push(ROUTES.DASHBOARD_OVERVIEW);
    },
  });
};
