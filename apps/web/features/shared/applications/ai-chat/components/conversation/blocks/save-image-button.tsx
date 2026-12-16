"use client";

import { Button } from "@cloudvault/ui/components/button";
import { CheckIcon, CloudUploadIcon, LoaderCircleIcon } from "lucide-react";
import { useSaveChatImage } from "../../../hooks/use-save-chat-image";

export default function SaveImageButton({
  messageId,
  imageId,
  saved,
}: {
  messageId: string;
  imageId: string;
  saved: boolean;
}) {
  const { mutate, isPending } = useSaveChatImage();

  if (saved) {
    return (
      <span className="flex shrink-0 items-center gap-1 text-xs text-success-text">
        <CheckIcon className="size-3.5" />
        Saved to CloudVault
      </span>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={() => mutate({ messageId, imageId })}
    >
      {isPending ? (
        <LoaderCircleIcon className="animate-spin" />
      ) : (
        <CloudUploadIcon />
      )}
      Save to CloudVault
    </Button>
  );
}
