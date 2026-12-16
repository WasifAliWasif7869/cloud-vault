import { TabsTrigger } from "@cloudvault/ui/components/tabs";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export default function SegmentedTabsTrigger({
  className,
  ...props
}: ComponentProps<typeof TabsTrigger>) {
  return (
    <TabsTrigger
      className={cn(
        "h-full cursor-pointer rounded-md px-4 text-sm text-muted-foreground transition-colors duration-(--duration-fast) ease-out-quad hover:text-foreground-strong data-active:bg-background data-active:text-foreground-strong data-active:shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
