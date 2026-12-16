"use client";

import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CheckIcon, PencilIcon } from "lucide-react";
import { useForm } from "react-hook-form";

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
import { useGetConnectors } from "../hooks/use-get-connectors";
import { useRenameConnector } from "../hooks/use-rename-connector";
import {
  RenameConnectorFormValues,
  renameConnectorSchema,
} from "../schemas/rename-connector.schema";

export default function RenameConnectorModal({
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
  const form = useForm<RenameConnectorFormValues>({
    resolver: standardSchemaResolver(renameConnectorSchema),
    defaultValues: { name: connector?.name ?? "" },
  });
  const { mutateAsync, isPending } = useRenameConnector();

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (!value) form.reset();
  }

  async function onSubmit(values: RenameConnectorFormValues) {
    await mutateAsync({ connectorId, name: values.name });
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="brand">
            <PencilIcon />
          </IconChip>
          <DialogTitle>Rename Drive account</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Give {connector?.accountEmail ?? "this account"} a label you will
          recognise. This only changes how it appears in CloudVault.
        </p>
        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          isPending={isPending}
          className="grid gap-4"
        >
          <InputWithIcon
            name="name"
            icon={<PencilIcon />}
            placeholder="Work Drive"
            label={
              <span className="text-xs tracking-widest text-muted-foreground">
                Display name
              </span>
            }
          />
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancel
            </DialogClose>
            <FormButton type="submit">
              <CheckIcon />
              Save
            </FormButton>
          </DialogFooter>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
