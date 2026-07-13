"use client";

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { TriangleAlertIcon, UnplugIcon } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import IconChip from "@/components/shared/icon-chip";
import InputWithIcon from "@/components/shared/input-with-icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDisconnectGoogleDrive } from "../hook/use-disconnect-google-drive";
import {
  DisconnectDriveFormValues,
  disconnectDriveSchema,
} from "../schemas/disconnect-drive.schema";

export default function DisconnectDriveModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const form = useForm<DisconnectDriveFormValues>({
    resolver: standardSchemaResolver(disconnectDriveSchema),
    defaultValues: { confirmation: "" },
  });
  const { mutateAsync, isPending } = useDisconnectGoogleDrive();
  const confirmation = useWatch({
    control: form.control,
    name: "confirmation",
  });

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (!value) form.reset();
  }

  async function onSubmit() {
    await mutateAsync();
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="destructive">
            <TriangleAlertIcon />
          </IconChip>
          <DialogTitle>Disconnect Google Drive</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Disconnecting your Google Drive will permanently remove all of your
          Drive files and folders from CloudVault. This action cannot be undone.
        </p>
        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          isPending={isPending}
          className="grid gap-4"
        >
          <InputWithIcon
            name="confirmation"
            icon={<TriangleAlertIcon />}
            placeholder="delete"
            label={
              <span className="text-xs tracking-widest text-muted-foreground">
                Type &quot;delete&quot; to confirm
              </span>
            }
          />
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancel
            </DialogClose>
            <FormButton
              type="submit"
              variant="destructive"
              disabled={confirmation !== "delete" || isPending}
            >
              <UnplugIcon />
              Disconnect
            </FormButton>
          </DialogFooter>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
