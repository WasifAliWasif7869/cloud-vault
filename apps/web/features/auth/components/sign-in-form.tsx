"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Mail, Lock } from "lucide-react";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useLogin } from "../hooks/use-login";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import { SignInFormValues, signInSchema } from "../schemas/sign-in.schema";

export default function SignInForm() {
  const { mutate, isPending } = useLogin();
  const form = useForm<SignInFormValues>({
    resolver: standardSchemaResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values: SignInFormValues) {
    mutate(values);
  }

  return (
    <FormProvider
      form={form}
      disabled={isPending}
      isPending={isPending}
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <InputWithIcon
        name="email"
        icon={<Mail />}
        placeholder="Email"
        type="email"
      />

      <InputWithIcon
        name="password"
        icon={<Lock />}
        placeholder="Password"
        type="password"
      />

      <FormButton type="submit" className="w-full" variant="brand">
        Login
      </FormButton>
    </FormProvider>
  );
}
