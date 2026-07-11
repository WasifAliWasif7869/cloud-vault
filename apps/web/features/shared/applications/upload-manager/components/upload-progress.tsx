import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { StatusEnum } from "../types";

const progressBarVariants = cva("h-full rounded-full transition-[width]", {
  variants: {
    variant: {
      hashing: "bg-info",
      uploading: "bg-primary",
      paused: "bg-muted-foreground",
      completed: "bg-success",
      cancelled: "bg-muted-foreground",
      failed: "bg-destructive",
      error: "bg-destructive",
    } satisfies Record<StatusEnum, string>,
  },
  defaultVariants: { variant: "hashing" },
});

export function UploadProgress({
  value,
  variant,
  className,
}: { value: number; className?: string } & VariantProps<
  typeof progressBarVariants
>) {
  return (
    <div
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-white/10",
        className,
      )}
    >
      <div
        className={progressBarVariants({ variant })}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
