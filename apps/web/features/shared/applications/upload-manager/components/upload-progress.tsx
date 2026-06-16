import { cn } from "@/lib/utils";
import type { FileStatus } from "@/stores/use-file-store";
import { cva, type VariantProps } from "class-variance-authority";

// Bar color per status — uses the shared semantic theme tokens.
const progressBarVariants = cva("h-full rounded-full transition-[width]", {
  variants: {
    variant: {
      hashing: "bg-info",
      uploading: "bg-primary",
      complete: "bg-success",
      cancelled: "bg-muted-foreground",
      error: "bg-destructive",
    } satisfies Record<FileStatus, string>,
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
