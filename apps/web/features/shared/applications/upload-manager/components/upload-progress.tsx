import { ProgressBar, progressBarVariants } from "@cloudvault/ui/components/progress-bar";
import type { VariantProps } from "class-variance-authority";
import type { StatusEnum } from "../types";

type ProgressBarVariant = NonNullable<
  VariantProps<typeof progressBarVariants>["variant"]
>;

const STATUS_VARIANT: Record<StatusEnum, ProgressBarVariant> = {
  hashing: "info",
  uploading: "primary",
  paused: "muted",
  completed: "success",
  cancelled: "muted",
  failed: "destructive",
  error: "destructive",
};

export function UploadProgress({
  value,
  variant = "hashing",
  className,
}: {
  value: number;
  variant?: StatusEnum;
  className?: string;
}) {
  return (
    <ProgressBar
      value={value}
      variant={STATUS_VARIANT[variant]}
      className={className}
    />
  );
}
