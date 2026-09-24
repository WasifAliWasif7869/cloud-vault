"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import AddShortcutDialog from "./add-shortcut-dialog";

export default function AddShortcutTile() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex cursor-pointer flex-col items-center gap-2 rounded-xl p-3 transition hover:bg-accent"
      >
        <span className="grid size-12 place-items-center rounded-xl border border-dashed border-border text-muted-foreground">
          <Plus className="size-5" />
        </span>
        <span className="text-xs text-muted-foreground">Add shortcut</span>
      </button>
      {open ? <AddShortcutDialog open={open} setOpen={setOpen} /> : null}
    </>
  );
}
