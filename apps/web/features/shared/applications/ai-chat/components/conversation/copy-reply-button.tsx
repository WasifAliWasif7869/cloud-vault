"use client";

import { Button } from "@cloudvault/ui/components/button";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Hint from "@/components/shared/hint";
import { COPIED_RESET_MS } from "../../lib/markdown";

export default function CopyReplyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      toast.error("Couldn't copy. Allow clipboard access and try again.");
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_RESET_MS);
  }

  return (
    <Hint label={copied ? "Copied" : "Copy reply as Markdown"}>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        onClick={handleCopy}
        aria-label={copied ? "Reply copied" : "Copy reply"}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </Hint>
  );
}
