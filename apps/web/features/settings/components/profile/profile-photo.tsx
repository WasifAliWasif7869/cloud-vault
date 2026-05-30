"use client";

import { Controller } from "react-hook-form";

import AvatarUploader from "@/components/shared/avatar-uploader";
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

export default function ProfilePhoto() {
  const { control, watch } = useFormContext<ProfileFormValues>();
  const initials = getInitials(watch("displayName") ?? "");

  return (
    <section className="rounded-section">
      <h4 className="h4">Profile photo</h4>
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
    </section>
  );
}
