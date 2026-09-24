import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BrowserAppIcon({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid place-items-center rounded-lg bg-info-muted text-info-text ring-1 ring-border",
        className,
      )}
    >
      <Globe className="size-1/2" />
    </span>
  );
}
