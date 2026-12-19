"use client";

import { Controller } from "react-hook-form";
import { Checkbox } from "@cloudvault/ui/components/checkbox";
import { useFormContext } from "@/components/shared/form";
import type { UserSession } from "@/features/shared/applications/account-settings/hooks/use-get-sessions";
import { getDeviceName } from "@/features/shared/applications/account-settings/lib/sessions";
import type { SessionLimitFormValues } from "../../schemas/session-limit.schema";

export default function SessionSignOutCheckbox({
  session,
}: {
  session: UserSession;
}) {
  const { control, disabled } = useFormContext<SessionLimitFormValues>();

  return (
    <Controller
      control={control}
      name="sessionIds"
      render={({ field }) => (
        <Checkbox
          checked={field.value.includes(session.sessionId)}
          onCheckedChange={(checked) =>
            field.onChange(
              checked
                ? [...field.value, session.sessionId]
                : field.value.filter((id) => id !== session.sessionId),
            )
          }
          onBlur={field.onBlur}
          disabled={disabled}
          aria-label={`Sign out ${getDeviceName(session.deviceDetails)}`}
          className="mt-1"
        />
      )}
    />
  );
}
