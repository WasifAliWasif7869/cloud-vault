import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const surfaceCardVariants = cva("relative flex flex-col rounded-xl", {
  variants: {
    tone: {
      plain: "border border-border bg-muted/40",
      elevated: "border border-border bg-surface-3 shadow-popover",
      quiet: "border border-border/60 bg-transparent",
    },
    padding: {
      none: "",
      default: "p-6",
      lg: "p-8",
    },
  },
  defaultVariants: {
    tone: "plain",
    padding: "default",
  },
});

export type SurfaceCardProps = ComponentProps<"div"> &
  VariantProps<typeof surfaceCardVariants>;

export default function SurfaceCard({
  tone,
  padding,
  className,
  ...props
}: SurfaceCardProps) {
  return (
    <div
      className={cn(surfaceCardVariants({ tone, padding }), className)}
      {...props}
    />
  );
}

export { surfaceCardVariants };
