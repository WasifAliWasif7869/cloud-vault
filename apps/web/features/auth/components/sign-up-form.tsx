"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { User, Mail, Lock } from "lucide-react";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useSignUp } from "../hooks/use-sign-up";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import { SignUpFormValues, signUpSchema } from "../schemas/sign-up.schema";

export default function SignUpForm() {
  const { mutate, isPending } = useSignUp();
  const form = useForm<SignUpFormValues>({
    resolver: standardSchemaResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  function onSubmit(values: SignUpFormValues) {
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
        name="name"
        icon={<User />}
        placeholder="Name"
        type="text"
      />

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
        Create account
      </FormButton>
    </FormProvider>
  );
}
