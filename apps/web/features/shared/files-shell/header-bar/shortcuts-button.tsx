"use client";

import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import { FILE_HOTKEYS } from "@/features/my-files/lib/file-hotkeys";
import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { KeyboardIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

const ShortcutsModal = dynamic(() => import("./shortcuts-modal"), {
  ssr: false,
});

export default function ShortcutsButton() {
  const [open, setOpen] = useState(false);
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const activitiesOpen = useActivitiesOverlay((state) => state.open);
  const isFilesFocused = useWindowsStore(
    (state) => state.focusedId === "files",
  );

  useHotkeys(
    FILE_HOTKEYS.help.map((hotkey) => ({
      hotkey,
      callback: () => setOpen((value) => !value),
    })),
    {
      enabled: isFilesFocused && !keyboardCaptured && !activitiesOpen,
      ignoreInputs: false,
    },
  );

  return (
    <>
      <Hint label="Keyboard shortcuts" shortcut={FILE_HOTKEYS.help[0]}>
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={() => setOpen(true)}
          aria-label="Keyboard shortcuts"
        >
          <KeyboardIcon />
        </Button>
      </Hint>
      {open ? <ShortcutsModal open={open} setOpen={setOpen} /> : null}
    </>
  );
}
