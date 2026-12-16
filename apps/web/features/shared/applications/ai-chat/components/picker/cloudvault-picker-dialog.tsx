"use client";

import IconChip from "@/components/shared/icon-chip";
import { Button } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { CloudIcon } from "lucide-react";
import AttachSelectedButton from "./attach-selected-button";
import CloudVaultFileList from "./cloudvault-file-list";
import SelectionSummary from "./selection-summary";

export default function CloudVaultPickerDialog() {
  const open = useAiChatStore((state) => state.pickerOpen);
  const setPickerOpen = useAiChatStore((state) => state.setPickerOpen);

  if (!open) return null;

  return (
    <Dialog open onOpenChange={setPickerOpen}>
      <DialogContent className="flex h-[min(38rem,85vh)] flex-col sm:max-w-2xl">
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="brand">
            <CloudIcon />
          </IconChip>
          <div className="min-w-0">
            <DialogTitle>Attach from CloudVault</DialogTitle>
            <DialogDescription>
              The AI reads text, code, PDFs and transcripts of audio and video.
            </DialogDescription>
          </div>
        </DialogHeader>
        <CloudVaultFileList />
        <DialogFooter className="items-center">
          <SelectionSummary />
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <AttachSelectedButton />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
