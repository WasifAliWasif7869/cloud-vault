"use client";

import { Progress } from "@base-ui/react/progress";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../lib/utils";

const progressBarVariants = cva("h-full rounded-full transition-[width] duration-(--duration-normal) ease-out-quad", {
  variants: {
    variant: {
      primary: "bg-primary",
      info: "bg-info",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
      muted: "bg-muted-foreground",
    },
  },
  defaultVariants: { variant: "primary" },
});

function ProgressBar({
  className,
  variant,
  ...props
}: Progress.Root.Props & VariantProps<typeof progressBarVariants>) {
  return (
    <Progress.Root
      data-slot="progress-bar"
      className={cn("h-1.5 w-full", className)}
      {...props}
    >
      <Progress.Track
        data-slot="progress-bar-track"
        className="h-full w-full overflow-hidden rounded-full bg-muted"
      >
        <Progress.Indicator
          data-slot="progress-bar-indicator"
          className={progressBarVariants({ variant })}
        />
      </Progress.Track>
    </Progress.Root>
  );
}

export { ProgressBar, progressBarVariants };
