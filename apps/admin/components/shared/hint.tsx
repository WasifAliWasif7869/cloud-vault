import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@cloudvault/ui/components/tooltip";
import type { ComponentProps, ReactElement, ReactNode } from "react";

export default function Hint({
  label,
  side = "top",
  children,
}: {
  label: ReactNode;
  side?: ComponentProps<typeof TooltipContent>["side"];
  children: ReactElement;
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  );
}
