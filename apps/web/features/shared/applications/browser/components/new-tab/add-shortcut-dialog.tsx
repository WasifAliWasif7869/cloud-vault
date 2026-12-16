"use client";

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
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CheckIcon, Globe, LinkIcon, StarIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { useAddBookmark } from "../../hooks/use-add-bookmark";
import { normalizeUrl } from "../../lib/browser";
import {
  bookmarkSchema,
  type BookmarkFormValues,
} from "../../schemas/bookmark.schema";

export default function AddShortcutDialog({
  open,
  setOpen,
  defaultValues,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  defaultValues?: BookmarkFormValues;
}) {
  const form = useForm<BookmarkFormValues>({
    resolver: standardSchemaResolver(bookmarkSchema),
    defaultValues: defaultValues ?? { title: "", url: "" },
  });
  const { mutateAsync, isPending } = useAddBookmark();

  function handleOpenChange(value: boolean) {
    setOpen(value);
    if (!value) form.reset();
  }

  async function onSubmit(values: BookmarkFormValues) {
    const url = normalizeUrl(values.url);
    if (!url) return;
    await mutateAsync({ title: values.title, url });
    handleOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="brand">
            <StarIcon />
          </IconChip>
          <DialogTitle>Add a shortcut</DialogTitle>
        </DialogHeader>
        <FormProvider
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          isPending={isPending}
          className="grid gap-4"
        >
          <InputWithIcon
            name="title"
            icon={<Globe />}
            placeholder="Docs"
            label={
              <span className="text-xs tracking-widest text-muted-foreground">
                Name
              </span>
            }
          />
          <InputWithIcon
            name="url"
            icon={<LinkIcon />}
            placeholder="example.com"
            label={
              <span className="text-xs tracking-widest text-muted-foreground">
                Address
              </span>
            }
          />
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancel
            </DialogClose>
            <FormButton type="submit" requireDirty={!defaultValues}>
              <CheckIcon />
              Save
            </FormButton>
          </DialogFooter>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
