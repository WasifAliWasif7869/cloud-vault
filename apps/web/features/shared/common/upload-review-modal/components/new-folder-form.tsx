"use client";

import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputWithIcon from "@/components/shared/input-with-icon";
import { Button } from "@cloudvault/ui/components/button";
import { useCreateFolder } from "@/features/shared/hooks/use-create-folder";
import type { FolderDestination } from "@/features/shared/hooks/use-folder-destination";
import {
  CreateFolderFormValues,
  createFolderSchema,
} from "@/features/shared/schemas/create-folder.schema";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CheckIcon, FolderIcon, FolderPlusIcon } from "lucide-react";
import { useForm } from "react-hook-form";

export default function NewFolderForm({
  destination,
  isOpen,
  setIsOpen,
}: {
  destination: FolderDestination;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}) {
  const form = useForm<CreateFolderFormValues>({
    resolver: standardSchemaResolver(createFolderSchema),
    defaultValues: { folderName: "" },
  });
  const { mutate, isPending } = useCreateFolder();

  function close() {
    setIsOpen(false);
    form.reset();
  }

  function onSubmit(values: CreateFolderFormValues) {
    if (destination.hasFolderNamed(values.folderName)) {
      form.setError("folderName", {
        message: `A folder named "${values.folderName}" already exists here.`,
      });
      return;
    }
    mutate(
      { name: values.folderName, parentId: destination.currentId },
      {
        onSuccess: (folder) => {
          destination.setTrail([
            ...destination.trail,
            { id: folder.documentId, name: folder.name },
          ]);
          close();
        },
      },
    );
  }

  if (!isOpen) {
    return (
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="self-start"
        onClick={() => setIsOpen(true)}
      >
        <FolderPlusIcon data-icon="inline-start" />
        New folder in {destination.destinationName}
      </Button>
    );
  }

  return (
    <FormProvider
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      isPending={isPending}
      className="flex items-end gap-2"
    >
      <div className="min-w-0 grow">
        <InputWithIcon
          name="folderName"
          icon={<FolderIcon />}
          placeholder="Untitled folder"
          autoComplete="off"
          autoFocus
          label={
            <span className="text-xs tracking-widest text-muted-foreground">
              New folder in {destination.destinationName}
            </span>
          }
        />
      </div>
      <Button type="button" variant="ghost" onClick={close}>
        Cancel
      </Button>
      <FormButton type="submit">
        <CheckIcon />
        Create
      </FormButton>
    </FormProvider>
  );
}
