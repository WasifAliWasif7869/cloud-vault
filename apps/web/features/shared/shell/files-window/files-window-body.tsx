"use client";

import { useFilesWindow } from "@/stores/use-files-window";

export default function FilesWindowBody() {
  const setOutlet = useFilesWindow((state) => state.setOutlet);

  return <div ref={setOutlet} className="flex min-h-0 grow overflow-hidden" />;
}
