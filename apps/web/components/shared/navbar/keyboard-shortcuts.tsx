"use client";

import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { useHotkey } from "@tanstack/react-hotkeys";
import { Keyboard } from "lucide-react";
import { useState } from "react";

const shortcuts: { label: string; keys: string[] }[] = [
  { label: "Open keyboard shortcuts", keys: ["Cmd", "H"] },
  { label: "Toggle sidebar", keys: ["Cmd", "B"] },
];

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useHotkey({ key: "h", mod: true }, (event) => {
    event.preventDefault();
    setOpen((prev) => !prev);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label="Keyboard shortcuts"
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <Keyboard />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            Quickly access common actions with these shortcuts.
          </DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-1">
          {shortcuts.map((shortcut) => (
            <li
              key={shortcut.label}
              className="flex items-center justify-between rounded-md px-3 py-2 hover:bg-muted"
            >
              <span className="text-sm">{shortcut.label}</span>
              <KbdGroup>
                {shortcut.keys.map((key, i) => (
                  <span key={key} className="flex items-center gap-1">
                    {i > 0 && (
                      <span className="text-xs text-muted-foreground">+</span>
                    )}
                    <Kbd>{key}</Kbd>
                  </span>
                ))}
              </KbdGroup>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
