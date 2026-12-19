import { useMutation } from "@tanstack/react-query";
import { post } from "@/lib/axios";
import { SignInFormValues } from "../schemas/sign-in.schema";

export const useLogin = () => {
  return useMutation({
    mutationFn: (values: SignInFormValues) => {
      return post<BaseApiResponse>("/auth/sign-in", values);
    },
  });
};
