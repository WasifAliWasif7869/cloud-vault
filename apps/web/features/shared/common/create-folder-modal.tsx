"use client";

import { useRef } from "react";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CheckIcon, FolderIcon, FolderPlusIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import IconChip from "@/components/shared/icon-chip";
import InputWithIcon from "@/components/shared/input-with-icon";
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { useSelectionLocation } from "@/features/my-files/hooks/use-selection-location";
import { useDocumentSelection } from "@/stores/use-document-selection";
import {
  CreateFolderFormValues,
  createFolderSchema,
} from "../schemas/create-folder.schema";
import { useCreateFolder } from "../hooks/use-create-folder";
import { useDocumentTarget } from "../hooks/use-document-target";
import { useFolderDestination } from "../hooks/use-folder-destination";
import DestinationField from "./destination-field";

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
  const { mutate, isPending } = useCreateFolder();
  const destination = useFolderDestination();
  const { connectorId } = useDocumentTarget();
  const { setParentId } = useDocumentFilters();
  const location = useSelectionLocation();
  const nameFieldRef = useRef<HTMLDivElement>(null);

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (!value) form.reset();
  }

  function revealFolder(folder: { documentId: string; name: string }) {
    if (!destination.isCurrentView) {
      toast(`Created "${folder.name}" in ${destination.destinationName}`, {
        action: {
          label: "Open",
          onClick: () => setParentId(folder.documentId, connectorId),
        },
      });
      return;
    }
    useDocumentSelection.getState().selectOnly(location, folder.documentId);
    requestAnimationFrame(() =>
      document
        .querySelector(`[data-document="${CSS.escape(folder.documentId)}"]`)
        ?.scrollIntoView({ block: "nearest" }),
    );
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
          handleOpenChange(false);
          revealFolder(folder);
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        initialFocus={() =>
          nameFieldRef.current?.querySelector("input") ?? true
        }
      >
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="amber">
            <FolderPlusIcon />
          </IconChip>
          <DialogTitle>New folder</DialogTitle>
        </DialogHeader>
        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          isPending={isPending}
          className="grid gap-4"
        >
          <div ref={nameFieldRef}>
            <InputWithIcon
              name="folderName"
              icon={<FolderIcon />}
              placeholder="Untitled folder"
              autoComplete="off"
              label={
                <span className="text-xs tracking-widest text-muted-foreground">
                  Folder name
                </span>
              }
            />
          </div>
          <DestinationField
            label="In"
            destination={destination}
            emptyLabel="No subfolders. You can create the folder here."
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
