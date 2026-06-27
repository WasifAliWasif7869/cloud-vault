"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CheckIcon, FolderIcon, FolderPlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import IconChip from "@/components/shared/icon-chip";
import InputWithIcon from "@/components/shared/input-with-icon";
import {
  CreateFolderFormValues,
  createFolderSchema,
} from "../schemas/create-folder.schema";
import { useCreateFolder } from "../hooks/use-create-folder";

export default function CreateFolderModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const form = useForm<CreateFolderFormValues>({
    resolver: standardSchemaResolver(createFolderSchema),
    defaultValues: { folderName: "" },
  });
  const { mutateAsync, isPending } = useCreateFolder();

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (!value) form.reset();
  }

  async function onSubmit(values: CreateFolderFormValues) {
    await mutateAsync(values.folderName);
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="amber">
            <FolderPlusIcon />
          </IconChip>
          <DialogTitle>Add new folder</DialogTitle>
        </DialogHeader>
        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          isPending={isPending}
          className="grid gap-4"
        >
          <InputWithIcon
            name="folderName"
            icon={<FolderIcon />}
            placeholder="Untitled folder"
            label={
              <span className="text-xs tracking-widest text-muted-foreground">
                Folder name
              </span>
            }
          />
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancel
            </DialogClose>
            <FormButton type="submit">
              <CheckIcon />
              Create
            </FormButton>
          </DialogFooter>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
