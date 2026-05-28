import { useMutation } from "@tanstack/react-query";
import { post } from "@/lib/axios";
import { SignInFormValues } from "../sign-in/sign-in.schema";

export const useLogin = () => {
  return useMutation({
    mutationFn: (values: SignInFormValues) => {
      return post<BaseApiResponse>("/auth/login", values);
    },
    onSuccess: ({ data }) => {
      console.log(data.message);
    },
  });
};
