"use client";

import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { MailIcon, TriangleAlertIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormProvider } from "@/components/shared/form";
import IconChip from "@/components/shared/icon-chip";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useDeleteUser } from "../../hooks/use-delete-user";
import { useUserDetail } from "../../hooks/use-user-detail";
import {
  deleteUserSchema,
  type DeleteUserFormValues,
} from "../../schemas/delete-user.schema";
import DeleteUserSubmitButton from "./delete-user-submit-button";

export default function DeleteUserDialog({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const { data } = useUserDetail();
  const { mutate, isPending, isSuccess } = useDeleteUser();
  const form = useForm<DeleteUserFormValues>({
    resolver: standardSchemaResolver(deleteUserSchema),
    defaultValues: { confirmation: "" },
  });
  const email = data?.user.email ?? "";
  const isBusy = isPending || isSuccess;

  function onSubmit() {
    mutate(undefined, {
      onSuccess: () => toast.success(`${email} was deleted.`),
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isBusy && setOpen(next)}>
      <DialogContent className="sm:max-w-md" showCloseButton={!isBusy}>
        <DialogHeader className="items-start gap-3">
          <IconChip tone="destructive">
            <TriangleAlertIcon />
          </IconChip>
          <DialogTitle>Delete this account?</DialogTitle>
          <DialogDescription>
            This cancels any subscription and permanently deletes {data?.user.name}
            &apos;s files, chats and Drive connections. It can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          disabled={isBusy}
          isPending={isBusy}
          className="flex flex-col gap-4"
        >
          <InputWithIcon
            name="confirmation"
            icon={<MailIcon />}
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
              onClick={() => setOpen(false)}
              disabled={isBusy}
            >
              Cancel
            </Button>
            <DeleteUserSubmitButton email={email} />
          </DialogFooter>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
