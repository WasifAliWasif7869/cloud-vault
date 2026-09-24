import { cn } from "@/lib/utils";
import { HTMLAttributes, PropsWithChildren } from "react";

export const FloatingWindowContent = ({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) => {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col bg-transparent grow",
        className,
      )}
      {...props}
    />
  );
};
