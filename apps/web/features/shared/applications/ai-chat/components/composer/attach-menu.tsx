"use client";

import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import { InputGroupButton } from "@cloudvault/ui/components/input-group";
import { formatBytes } from "@/lib/format";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { CloudIcon, LaptopIcon, PaperclipIcon } from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import { toast } from "sonner";
import { useChatLimits } from "../../hooks/use-chat-limits";
import {
  MAX_UPLOAD_SIZE,
  UPLOAD_ACCEPT,
  type PendingAttachment,
} from "../../lib/chat";

export default function AttachMenu() {
  const inputRef = useRef<HTMLInputElement>(null);
  const count = useAiChatStore((state) => state.attachments.length);
  const addAttachments = useAiChatStore((state) => state.addAttachments);
  const setPickerOpen = useAiChatStore((state) => state.setPickerOpen);
  const { maxAttachments } = useChatLimits();
  const full = count >= maxAttachments;

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    const tooLarge = files.filter((file) => file.size > MAX_UPLOAD_SIZE);
    if (tooLarge.length) {
      toast.error(
        `${tooLarge.map((file) => file.name).join(", ")} ${tooLarge.length === 1 ? "is" : "are"} over ${formatBytes(MAX_UPLOAD_SIZE)}. Upload large files to CloudVault and attach them from there.`,
      );
    }
    const accepted = files
      .filter((file) => file.size <= MAX_UPLOAD_SIZE)
      .slice(0, Math.max(maxAttachments - count, 0));
    if (accepted.length < files.length - tooLarge.length) {
      toast.error(
        `Your plan lets you attach up to ${maxAttachments} ${maxAttachments === 1 ? "file" : "files"} per message.`,
      );
    }
    addAttachments(
      accepted.map((file): PendingAttachment => ({
        key: `upload:${file.name}:${file.size}:${file.lastModified}`,
        source: "upload",
        name: file.name,
        size: file.size,
        mimeType: file.type,
        file,
      })),
    );
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={UPLOAD_ACCEPT}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        onChange={handleFiles}
      />
      <ActionMenu>
        <ActionMenuTrigger
          disabled={full}
          render={
            <InputGroupButton
              size="xs"
              aria-label="Attach files"
              title={
                maxAttachments === 0
                  ? "Attachments aren't included in your plan"
                  : full
                    ? `Up to ${maxAttachments} ${maxAttachments === 1 ? "file" : "files"} per message`
                    : "Attach files"
              }
            />
          }
        >
          <PaperclipIcon />
          Attach
        </ActionMenuTrigger>
        <ActionMenuContent align="start" className="w-56">
          <ActionMenuItem onClick={() => setPickerOpen(true)}>
            <CloudIcon />
            From CloudVault
          </ActionMenuItem>
          <ActionMenuItem onClick={() => inputRef.current?.click()}>
            <LaptopIcon />
            Upload from this device
          </ActionMenuItem>
        </ActionMenuContent>
      </ActionMenu>
    </>
  );
}
