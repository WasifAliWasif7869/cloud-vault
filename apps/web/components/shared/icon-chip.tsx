import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * A square, tinted surface holding an icon. Used wherever an icon needs a
 * colored backdrop chip (modal headers, list leading icons, status markers)
 * so the tint/foreground pairing is defined once per `tone`.
 */
const iconChipVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-lg",
  {
    variants: {
      tone: {
        brand: "bg-primary/15 text-primary",
        amber: "bg-folder-amber/15 text-folder-amber",
        success: "bg-success-muted text-success",
        warning: "bg-warning-muted text-warning",
        info: "bg-info-muted text-info",
        destructive: "bg-destructive/15 text-destructive",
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
