import { buttonVariants } from "@cloudvault/ui/components/button";
import type { Config, PopoverDOM } from "driver.js";

export const TOUR_OVERLAY: Pick<
  Config,
  "overlayColor" | "overlayOpacity" | "stagePadding" | "stageRadius"
> = {
  overlayColor: "#000",
  overlayOpacity: 0.55,
  stagePadding: 6,
  stageRadius: 12,
};

const TOUR_POPOVER_CLASSES: Partial<Record<keyof PopoverDOM, string>> = {
  wrapper:
    "flex w-88 max-w-[calc(100vw-2rem)] flex-col gap-2 rounded-xl bg-popover p-4 font-sans text-sm text-popover-foreground shadow-window ring-1 ring-foreground/10",
  title:
    "pr-8 font-heading text-base leading-snug font-semibold text-foreground-strong",
  description:
    "mt-0 text-sm leading-relaxed text-muted-foreground [&_b]:font-medium [&_b]:text-foreground",
  footer:
    "-mx-4 -mb-4 mt-2 flex items-center gap-2 rounded-b-xl border-t bg-muted/50 px-4 py-3",
  progress: "text-xs text-muted-foreground",
  footerButtons: "flex items-center gap-2",
  previousButton: buttonVariants({ variant: "outline" }),
  nextButton: buttonVariants({ variant: "default" }),
  closeButton: buttonVariants({
    variant: "ghost",
    size: "icon-sm",
    className: "top-2 right-2 text-base text-muted-foreground",
  }),
};

export const applyTourTheme = (popover: PopoverDOM) => {
  for (const [part, classes] of Object.entries(TOUR_POPOVER_CLASSES)) {
    const element = popover[part as keyof PopoverDOM];
    if (element instanceof HTMLElement && classes) {
      element.classList.add(...classes.split(/\s+/).filter(Boolean));
    }
  }
};

export const hideTourArrow = (popover: PopoverDOM) => {
  popover.arrow.classList.add("hidden");
};
