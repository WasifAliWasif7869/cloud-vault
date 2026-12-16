import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const iconChipVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-lg",
  {
    variants: {
      tone: {
        brand: "bg-primary/20 text-primary-text",
        amber: "bg-folder-amber/20 text-folder-amber",
        success: "bg-success-muted text-success-text",
        warning: "bg-warning-muted text-warning-text",
        info: "bg-info-muted text-info-text",
        destructive: "bg-destructive-muted text-destructive-text",
        neutral: "bg-muted text-muted-foreground",
      },
      size: {
        sm: "size-7 [&>svg]:size-4",
        default: "size-9 [&>svg]:size-5",
        lg: "size-11 [&>svg]:size-6",
      },
    },
    defaultVariants: {
      tone: "brand",
      size: "default",
    },
  },
);

export type IconChipProps = React.ComponentProps<"div"> &
  VariantProps<typeof iconChipVariants>;

export default function IconChip({
  tone,
  size,
  className,
  ...props
}: IconChipProps) {
  return (
    <div
      data-slot="icon-chip"
      className={cn(iconChipVariants({ tone, size }), className)}
      {...props}
    />
  );
}

export { iconChipVariants };
