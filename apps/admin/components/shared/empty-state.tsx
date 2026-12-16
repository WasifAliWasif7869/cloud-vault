import IconChip, { type IconChipProps } from "@/components/shared/icon-chip";
import { cn } from "@/lib/utils";
import { PropsWithChildren, ReactNode } from "react";

export default function EmptyState({
  icon,
  tone = "neutral",
  title,
  description,
  className,
  children,
}: PropsWithChildren<{
  icon: ReactNode;
  tone?: IconChipProps["tone"];
  title: string;
  description?: ReactNode;
  className?: string;
}>) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 text-center",
        className,
      )}
    >
      <IconChip tone={tone} size="lg">
        {icon}
      </IconChip>
      <span className="text-sm font-medium text-foreground-strong">
        {title}
      </span>
      {description && (
        <span className="max-w-sm text-center text-xs text-pretty text-muted-foreground">
          {description}
        </span>
      )}
      {children}
    </div>
  );
}
