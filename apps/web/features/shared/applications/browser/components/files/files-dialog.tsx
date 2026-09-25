"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import FilesDialogContent from "./files-dialog-content";

export default function FilesDialog() {
  const chooserId = useBrowserStore((state) => state.fileChooser?.id);
  const filesOpen = useBrowserStore((state) => state.filesOpen);

  if (!chooserId && !filesOpen) return null;

  return <FilesDialogContent key={chooserId ?? "browse"} />;
}
