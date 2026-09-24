"use client";

import { useBrowserStore } from "@/stores/use-browser-store";
import { ShieldCheck, VenetianMask } from "lucide-react";
import { isAnonymous } from "../../lib/browser";
import NewTabSearch from "./new-tab-search";
import ShortcutsGrid from "./shortcuts-grid";

const ANONYMOUS_POINTS = [
  "Tabs and history are discarded when this window closes",
  "Cookies and site data never touch disk",
  "Your saved shortcuts stay hidden in this mode",
];

export default function NewTabPage() {
  const mode = useBrowserStore((state) => state.mode);
  const anonymous = isAnonymous(mode);

  return (
    <div className="@container h-full overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center gap-8 px-6 py-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <span
            data-anonymous={anonymous || undefined}
            className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] text-muted-foreground data-anonymous:bg-warning-muted data-anonymous:text-warning-text"
          >
            {anonymous ? (
              <VenetianMask className="size-3.5" />
            ) : (
              <ShieldCheck className="size-3.5" />
            )}
            {anonymous ? "Anonymous session" : "Persistent session"}
          </span>
          <h2 className="text-2xl font-semibold text-foreground-strong">
            {anonymous ? "You're browsing anonymously" : "Where to?"}
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {anonymous
              ? "Pages open in an isolated browser that forgets everything once you close this window."
              : "Pages open in an isolated browser. Nothing is provisioned until you go somewhere."}
          </p>
        </header>

        <NewTabSearch />

        {anonymous ? (
          <ul className="mx-auto space-y-2">
            {ANONYMOUS_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 text-xs text-muted-foreground"
              >
                <VenetianMask className="mt-0.5 size-3.5 shrink-0 text-warning-text" />
                {point}
              </li>
            ))}
          </ul>
        ) : (
          <ShortcutsGrid />
        )}
      </div>
    </div>
  );
}
