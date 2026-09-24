"use client";

import type { ShellApp } from "../lib/apps";
import { useAppLauncher } from "../hooks/use-app-launcher";

export default function DesktopIcon({ app }: { app: ShellApp }) {
  const { activate } = useAppLauncher(app);

  return (
    <button
      type="button"
      onDoubleClick={activate}
      onKeyDown={(e) => {
        if (e.key === "Enter") activate();
      }}
      className="flex w-22 flex-col items-center gap-1.5 rounded-lg p-2 text-center transition-colors duration-(--duration-fast) ease-out-quad hover:bg-accent focus-visible:bg-selection focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-surface-3/80 shadow-window [&_svg]:size-9">
        <app.Icon className="rounded-lg" />
      </span>
      <span className="line-clamp-2 text-xs font-medium text-foreground-strong [text-shadow:0_1px_2px_rgb(0_0_0/0.8)]">
        {app.label}
      </span>
    </button>
  );
}
