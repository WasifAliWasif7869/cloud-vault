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
import InputWithIcon from "@/components/shared/input-with-icon";
import {
  CreateFolderFormValues,
  createFolderSchema,
} from "../schemas/create-folder.schema";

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

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (!value) form.reset();
  }

  function onSubmit(_values: CreateFolderFormValues) {
    // TODO: create the folder via API with _values.folderName
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-amber-400/15 text-amber-400">
            <FolderPlusIcon className="size-5" />
          </div>
          <DialogTitle>Add new folder</DialogTitle>
        </DialogHeader>
        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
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
