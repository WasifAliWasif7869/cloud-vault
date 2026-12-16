"use client";

import { Button } from "@cloudvault/ui/components/button";
import { CloudUpload, Loader2 } from "lucide-react";
import { useSaveHomeFile } from "../../hooks/use-save-home-file";

export default function SaveToCloudVaultButton({
  path,
  name,
}: {
  path: string;
  name: string;
}) {
  const { mutate, isPending } = useSaveHomeFile();

  return (
    <Button
      size="sm"
      variant="ghost"
      disabled={isPending}
      aria-label={`Save ${name} to CloudVault`}
      onClick={() => mutate(path)}
      className="shrink-0 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 disabled:opacity-100"
    >
      {isPending ? <Loader2 className="animate-spin" /> : <CloudUpload />}
      <span>Save to CloudVault</span>
    </Button>
  );
}
