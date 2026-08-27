"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { Check } from "lucide-react";
import type { BROWSER_MODES } from "../lib/browser";

export default function ModeOptionCard({
  option,
}: {
  option: (typeof BROWSER_MODES)[number];
}) {
  const startSession = useBrowserStore((state) => state.startSession);
  const persistedTabs = useBrowserStore((state) => state.persistedTabs);
  const Icon = option.icon;
  const resumable = option.mode === "persistent" && persistedTabs.length > 0;

  return (
    <button
      type="button"
      data-mode={option.mode}
      onClick={() => startSession(option.mode)}
      className="group/mode flex flex-1 cursor-pointer flex-col gap-3 rounded-xl border border-white/10 bg-white/3 p-5 text-left transition hover:border-white/20 hover:bg-white/6 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="flex items-center gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-white/6 text-foreground-strong group-data-[mode=anonymous]/mode:bg-warning-muted group-data-[mode=anonymous]/mode:text-warning">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-foreground-strong">{option.title}</p>
          <p className="text-xs text-muted-foreground">{option.tagline}</p>
        </div>
      </div>

      <ul className="flex flex-col gap-1.5">
        {option.points.map((point) => (
          <li
            key={point}
            className="flex items-start gap-2 text-xs text-muted-foreground"
          >
            <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
            <span>{point}</span>
          </li>
        ))}
      </ul>

      {resumable && (
        <p className="text-xs text-info">
          {persistedTabs.length} tab{persistedTabs.length === 1 ? "" : "s"} from
          your last session will be restored
        </p>
      )}
    </button>
  );
}
