"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { Check } from "lucide-react";
import { NATIVE_CHROME_UI, type BROWSER_MODES } from "../lib/browser";
import { connectBrowser } from "../lib/rbi-session";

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
      onClick={() => {
        startSession(option.mode);
        if (NATIVE_CHROME_UI) void connectBrowser();
      }}
      className="group/mode flex flex-1 cursor-pointer flex-col gap-3 rounded-xl border border-border bg-secondary p-5 text-left transition hover:border-ring hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="flex items-center gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-secondary text-foreground-strong group-data-[mode=anonymous]/mode:bg-warning-muted group-data-[mode=anonymous]/mode:text-warning-text">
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
            <Check className="mt-0.5 size-3.5 shrink-0 text-success-text" />
            <span>{point}</span>
          </li>
        ))}
      </ul>

      {resumable && (
        <p className="text-xs text-info-text">
          {persistedTabs.length} tab{persistedTabs.length === 1 ? "" : "s"} from
          your last session will be restored
        </p>
      )}
    </button>
  );
}
