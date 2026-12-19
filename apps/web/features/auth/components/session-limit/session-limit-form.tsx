"use client";

import { useForm, useWatch } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import ErrorFallback from "@/components/shared/error-fallback";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import { DialogFooter } from "@cloudvault/ui/components/dialog";
import SessionCard from "@/features/shared/applications/account-settings/components/devices/session-card";
import SessionsSkeleton from "@/features/shared/applications/account-settings/components/devices/sessions-skeleton";
import { useCompleteSignIn } from "../../hooks/use-complete-sign-in";
import { useSignInSessions } from "../../hooks/use-sign-in-sessions";
import {
  type SessionLimitFormValues,
  sessionLimitSchema,
} from "../../schemas/session-limit.schema";
import AuthFormError from "../auth-form-error";
import CancelSignInButton from "./cancel-sign-in-button";
import SessionSignOutCheckbox from "./session-sign-out-checkbox";

const devices = (count: number) => `${count} ${count === 1 ? "device" : "devices"}`;

export default function SessionLimitForm() {
  const { data, isPending, isError, error, refetch } = useSignInSessions();
  const completeSignIn = useCompleteSignIn();
  const form = useForm<SessionLimitFormValues>({
    resolver: standardSchemaResolver(sessionLimitSchema),
    defaultValues: { sessionIds: [] },
  });
  const selected = useWatch({ control: form.control, name: "sessionIds" });

  if (isPending) return <SessionsSkeleton />;

  if (isError) return <ErrorFallback error={error} onRetry={() => refetch()} />;

  const required = Math.max(data.sessions.length - data.limit + 1, 1);

  return (
    <FormProvider
      form={form}
      disabled={completeSignIn.isPending}
      isPending={completeSignIn.isPending}
      onSubmit={form.handleSubmit((values) => completeSignIn.mutate(values))}
      className="flex min-h-0 flex-col gap-4"
    >
      <p className="text-sm text-muted-foreground">
        Your plan lets you stay signed in on {devices(data.limit)} at once.
        Select at least {devices(required)} to sign out.
      </p>

      <AuthFormError error={completeSignIn.error} />

      <div className="-mx-1 flex max-h-80 flex-col gap-3 overflow-y-auto px-1">
        {data.sessions.map((session) => (
          <SessionCard key={session.sessionId} session={session}>
            <SessionSignOutCheckbox session={session} />
          </SessionCard>
        ))}
      </div>

      <DialogFooter>
        <CancelSignInButton />
        <FormButton
          type="submit"
          variant="brand"
          disabled={selected.length < required}
        >
          Sign out and continue
        </FormButton>
      </DialogFooter>
    </FormProvider>
  );
}
