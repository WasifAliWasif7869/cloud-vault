"use client";

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { TriangleAlertIcon, UnplugIcon } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import IconChip from "@/components/shared/icon-chip";
import InputWithIcon from "@/components/shared/input-with-icon";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { useDisconnectConnector } from "../hooks/use-disconnect-connector";
import { useGetConnectors } from "../hooks/use-get-connectors";
import {
  DisconnectDriveFormValues,
  disconnectDriveSchema,
} from "../schemas/disconnect-drive.schema";

export default function DisconnectDriveModal({
  connectorId,
  open,
  setOpen,
}: {
  connectorId: string;
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const { data } = useGetConnectors();
  const connector = data?.connectors.find(
    (item) => item.connectorId === connectorId,
  );
  const form = useForm<DisconnectDriveFormValues>({
    resolver: standardSchemaResolver(disconnectDriveSchema),
    defaultValues: { confirmation: "" },
  });
  const { mutateAsync, isPending } = useDisconnectConnector();
  const confirmation = useWatch({
    control: form.control,
    name: "confirmation",
  });

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (!value) form.reset();
  }

  async function onSubmit() {
    await mutateAsync(connectorId);
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="destructive">
            <TriangleAlertIcon />
          </IconChip>
          <DialogTitle>
            Disconnect {connector?.name ?? "Google Drive"}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Disconnecting {connector?.accountEmail ?? "this account"} will
          permanently remove its Drive files and folders from CloudVault. Your
          other connected accounts and uploaded files are untouched. This action
          cannot be undone.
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
