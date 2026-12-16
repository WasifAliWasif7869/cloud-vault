"use client";

import IconChip from "@/components/shared/icon-chip";
import { Button, buttonVariants } from "@cloudvault/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@cloudvault/ui/components/tabs";
import { useBrowserStore } from "@/stores/use-browser-store";
import { Cloud, FolderOpen, HardDrive } from "lucide-react";
import { useState } from "react";
import type { PickedFile } from "../../lib/files";
import { sendBrowserInput } from "../../lib/rbi-session";
import AttachFilesButton from "./attach-files-button";
import CloudVaultPanel from "./cloudvault-panel";
import HomePanel from "./home-panel";
import { FilePickerContext } from "./picker-context";

export default function FilesDialogContent() {
  const fileChooser = useBrowserStore((state) => state.fileChooser);
  const setFileChooser = useBrowserStore((state) => state.setFileChooser);
  const setFilesOpen = useBrowserStore((state) => state.setFilesOpen);
  const [selected, setSelected] = useState(new Map<string, PickedFile>());
  const choosing = Boolean(fileChooser);
  const multiple = fileChooser?.multiple ?? false;

  const toggle = (file: PickedFile) =>
    setSelected((current) => {
      if (current.has(file.key)) {
        const next = new Map(current);
        next.delete(file.key);
        return next;
      }
      return multiple
        ? new Map(current).set(file.key, file)
        : new Map([[file.key, file]]);
    });

  const handleOpenChange = (open: boolean) => {
    if (open) return;
    if (fileChooser) {
      sendBrowserInput({ type: "cancelFileChooser", id: fileChooser.id });
      setFileChooser(null);
    }
    setFilesOpen(false);
  };

  return (
    <FilePickerContext.Provider
      value={{
        choosing,
        accept: fileChooser?.accept ?? "",
        multiple,
        selected,
        toggle,
      }}
    >
      <Dialog open onOpenChange={handleOpenChange}>
        <DialogContent className="flex h-[min(38rem,85vh)] flex-col sm:max-w-2xl">
          <DialogHeader className="flex-row items-center gap-3">
            <IconChip tone="brand">
              <FolderOpen />
            </IconChip>
            <div className="min-w-0">
              <DialogTitle>
                {choosing
                  ? multiple
                    ? "Choose files"
                    : "Choose a file"
                  : "Browser files"}
              </DialogTitle>
              <DialogDescription>
                {choosing
                  ? "Pick from the browser's Home folder or from your CloudVault uploads."
                  : "Files the browser downloaded live in Home. Save any of them to CloudVault."}
              </DialogDescription>
            </div>
          </DialogHeader>

          <Tabs defaultValue="home" className="min-h-0 flex-1 gap-3">
            <TabsList className="flex gap-1 bg-transparent p-0">
              <TabsTrigger
                value="home"
                className={buttonVariants({
                  variant: "active-primary",
                  size: "sm",
                })}
              >
                <HardDrive />
                Home
              </TabsTrigger>
              <TabsTrigger
                value="cloudvault"
                className={buttonVariants({
                  variant: "active-primary",
                  size: "sm",
                })}
              >
                <Cloud />
                CloudVault
              </TabsTrigger>
            </TabsList>
            <TabsContent value="home" className="flex min-h-0 flex-col">
              <HomePanel />
            </TabsContent>
            <TabsContent value="cloudvault" className="flex min-h-0 flex-col">
              <CloudVaultPanel />
            </TabsContent>
          </Tabs>

          <DialogFooter className="items-center">
            {choosing && (
              <p className="mr-auto text-xs text-muted-foreground">
                {selected.size
                  ? `${selected.size} selected`
                  : multiple
                    ? "Select one or more files"
                    : "Select a file"}
              </p>
            )}
            <DialogClose render={<Button variant="ghost" />}>
              {choosing ? "Cancel" : "Close"}
            </DialogClose>
            <AttachFilesButton />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </FilePickerContext.Provider>
  );
}
