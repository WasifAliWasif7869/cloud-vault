"use client";

import { Mail, User } from "lucide-react";

import { Label } from "@/components/ui/label";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useFormContext } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import type { ProfileFormValues } from "../schemas/profile.schema";

export default function AccountDetails() {
  const {
    reset,
    formState: { errors },
  } = useFormContext<ProfileFormValues>();

  return (
    <section className="rounded-section">
      <h4 className="h4">Account details</h4>

      <div className="flex flex-col gap-2">
        <Label>Display name</Label>
        <InputWithIcon name="displayName" icon={<User />} type="text" />
      </div>

      <div className="flex flex-col gap-2">
        <Label>Email</Label>
        <InputWithIcon name="email" icon={<Mail />} type="email" />
        {!errors.email?.message && (
          <p className="text-xs text-muted-foreground">
            Changing your email requires re-verification.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label>Sign-in method</Label>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1 text-sm font-medium text-secondary-foreground">
          <Mail className="size-4" />
          Email &amp; password
        </span>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <FormButton type="submit" variant="brand">
          Save changes
        </FormButton>
        <FormButton type="button" variant="ghost" onClick={() => reset()}>
          Discard
        </FormButton>
      </div>
    </section>
  );
}
