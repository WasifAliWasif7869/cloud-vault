"use client";

import ErrorFallback from "@/components/shared/error-fallback";
import { FormProvider } from "@/components/shared/form";
import IconChip from "@/components/shared/icon-chip";
import InputWithIcon from "@/components/shared/input-with-icon";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { useGetProfile } from "@/hooks/use-get-profile";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Lock, Mail, TriangleAlertIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { useDeleteAccount } from "../../hooks/use-delete-account";
import { useHasPassword } from "../../hooks/use-has-password";
import {
  deleteAccountSchema,
  type DeleteAccountFormValues,
} from "../../schemas/delete-account.schema";
import DeleteAccountSubmitButton from "./delete-account-submit-button";

const defaultValues = { password: "", confirmation: "" };

export default function DeleteAccountModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const { data } = useGetProfile();
  const hasPassword = useHasPassword();
  const { mutate, isPending, isSuccess, error, reset } = useDeleteAccount();
  const form = useForm<DeleteAccountFormValues>({
    resolver: standardSchemaResolver(deleteAccountSchema),
    defaultValues,
  });
  const email = data?.user.email ?? "";
  const isBusy = isPending || isSuccess;

  function handleOpenChange(next: boolean) {
    if (isBusy) return;
    if (!next) {
      form.reset(defaultValues);
      reset();
    }
    setOpen(next);
  }

  function onSubmit(values: DeleteAccountFormValues) {
    reset();
    mutate(values);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton={!isBusy}>
        <DialogHeader className="items-start gap-3">
          <IconChip tone="destructive">
            <TriangleAlertIcon />
          </IconChip>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            This permanently deletes your files, chats and settings. It
            can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>

        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          disabled={isBusy}
          isPending={isBusy}
          className="flex flex-col gap-4"
        >
          {error && <ErrorFallback error={error} />}

          {hasPassword && (
            <InputWithIcon
              name="password"
              icon={<Lock />}
              type="password"
              label="Password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          )}

          <InputWithIcon
            name="confirmation"
            icon={<Mail />}
            label={
              <>
                Type <span className="font-semibold select-all">{email}</span>{" "}
                to confirm
              </>
            }
            placeholder={email}
            autoComplete="off"
            required
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isBusy}
            >
              Cancel
            </Button>
            <DeleteAccountSubmitButton email={email} />
          </DialogFooter>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
