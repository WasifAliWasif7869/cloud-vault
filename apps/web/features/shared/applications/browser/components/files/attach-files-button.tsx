"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useBrowserStore } from "@/stores/use-browser-store";
import { Loader2, Paperclip } from "lucide-react";
import { useChooseFiles } from "../../hooks/use-choose-files";
import { useFilePicker } from "./picker-context";

export default function AttachFilesButton() {
  const fileChooser = useBrowserStore((state) => state.fileChooser);
  const { selected } = useFilePicker();
  const { mutate, isPending } = useChooseFiles();

  if (!fileChooser) return null;

  return (
    <Button
      disabled={selected.size === 0 || isPending}
      onClick={() =>
        mutate({ id: fileChooser.id, files: [...selected.values()] })
      }
    >
      {isPending ? <Loader2 className="animate-spin" /> : <Paperclip />}
      {selected.size > 1 ? `Attach ${selected.size} files` : "Attach"}
    </Button>
  );
}
