"use client";

import { Controller } from "react-hook-form";
import { Mail, User } from "lucide-react";

import AvatarUploader from "@/components/shared/avatar-uploader";
import FormButton from "@/components/shared/form-button";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useFormContext } from "@/components/shared/form";
import type { ProfileFormValues } from "../../schemas/profile.schema";

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  );
}

export default function AccountDetails() {
  const { control, reset, watch } = useFormContext<ProfileFormValues>();
  const initials = getInitials(watch("displayName") ?? "");

  return (
    <section className="rounded-section">
      <h4 className="h4">Account details</h4>

      <Controller
        control={control}
        name="profileImage"
        render={({ field }) => (
          <AvatarUploader
            value={field.value}
            onChange={field.onChange}
            fallback={initials}
          />
        )}
      />

      <InputWithIcon
        name="displayName"
        icon={<User />}
        type="text"
        label="Display name"
        required
      />

      <div className="flex flex-col gap-1">
        <InputWithIcon
          name="email"
          icon={<Mail />}
          type="email"
          label="Email"
          required
        />
        <p className="text-xs text-muted-foreground">
          Changing your email requires re-verification.
        </p>
      </div>

      <div className="flex items-center gap-3">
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
