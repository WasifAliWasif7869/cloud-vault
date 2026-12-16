"use client";

import { Button } from "@cloudvault/ui/components/button";
import { DownloadIcon, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DocumentItem } from "../../../types/documents";
import { downloadFile } from "../lib/download-file";
import Hint from "@/components/shared/hint";

export default function DownloadButton({
  document,
}: {
  document: DocumentItem;
}) {
  const [downloading, setDownloading] = useState(false);

  const handleClick = async () => {
    setDownloading(true);
    try {
      await downloadFile(document.fileUri!, document.name);
    } catch {
      toast.error(`Couldn't download ${document.name}.`);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Hint label="Download image">
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Download"
        disabled={downloading}
        onClick={handleClick}
      >
        {downloading ? <Loader2 className="animate-spin" /> : <DownloadIcon />}
      </Button>
    </Hint>
  );
}
