"use client";

import { z } from "zod/v4";
import { useForm, FormProvider } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Mail, Lock } from "lucide-react";
import InputWithIcon from "@/components/shared/input-with-icon";
import { Button } from "@/components/ui/button";

const signInSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type SignInValues = z.infer<typeof signInSchema>;

export default function SignInForm() {
  const methods = useForm<SignInValues>({
    resolver: standardSchemaResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values: SignInValues) {
    console.log(values);
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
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

        <Button type="submit" className="w-full">
          Login
        </Button>
      </form>
    </FormProvider>
  );
}
