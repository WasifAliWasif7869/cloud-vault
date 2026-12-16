import { Kbd } from "@cloudvault/ui/components/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@cloudvault/ui/components/tooltip";
import { formatForDisplay, type Hotkey } from "@tanstack/react-hotkeys";
import type { ComponentProps, ReactElement, ReactNode } from "react";

export default function Hint({
  label,
  shortcut,
  side = "top",
  children,
}: {
  label: ReactNode;
  shortcut?: Hotkey;
  side?: ComponentProps<typeof TooltipContent>["side"];
  children: ReactElement;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>
        {label}
        {shortcut && <Kbd>{formatForDisplay(shortcut)}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}
