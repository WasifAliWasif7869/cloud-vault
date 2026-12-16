"use client";

import IconChip from "@/components/shared/icon-chip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@cloudvault/ui/components/dialog";
import { Kbd, KbdGroup } from "@cloudvault/ui/components/kbd";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { KeyboardIcon } from "lucide-react";
import { Fragment } from "react";
import { SHORTCUT_GROUPS } from "./shortcuts";

export default function ShortcutsModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex max-h-[90svh] flex-col overflow-y-auto sm:max-w-[min(40rem,calc(100%-2rem))]">
        <DialogHeader className="flex-row items-center gap-3">
          <IconChip tone="brand">
            <KeyboardIcon />
          </IconChip>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
        </DialogHeader>
        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {SHORTCUT_GROUPS.map((group) => (
            <section key={group.title} className="flex flex-col gap-1">
              <h3 className="text-xs font-medium text-muted-foreground">
                {group.title}
              </h3>
              <dl className="flex flex-col">
                {group.shortcuts
                  .filter((shortcut) => shortcut.keys.length > 0)
                  .map((shortcut) => (
                    <div
                      key={shortcut.label}
                      className="flex items-center justify-between gap-3 py-1"
                    >
                      <dt className="text-foreground-strong">
                        {shortcut.label}
                      </dt>
                      <dd>
                        <KbdGroup>
                          {shortcut.keys.map((key, index) => (
                            <Fragment key={key}>
                              {index > 0 && (
                                <span className="text-xs text-muted-foreground">
                                  /
                                </span>
                              )}
                              <Kbd>{formatForDisplay(key)}</Kbd>
                            </Fragment>
                          ))}
                        </KbdGroup>
                      </dd>
                    </div>
                  ))}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
