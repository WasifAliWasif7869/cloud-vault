"use client";

import Loader from "@/components/shared/loader";
import IconChip from "@/components/shared/icon-chip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Trash2Icon } from "lucide-react";
import { useTrashDocument } from "../hooks/use-trash-document";

export default function DeleteDocumentModal({
  documentId,
  open,
  setOpen,
}: {
  documentId: string;
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const { mutateAsync, isPending } = useTrashDocument();

  async function onConfirm() {
    await mutateAsync(documentId);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="destructive">
            <Trash2Icon />
          </IconChip>
          <DialogTitle>Delete document</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          This document will be moved to the recycle bin. It will stay there
          for 15 days, after which it will be removed permanently.
        </p>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button
            variant="destructive"
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending ? <Loader /> : <Trash2Icon />}
            Yes, delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
