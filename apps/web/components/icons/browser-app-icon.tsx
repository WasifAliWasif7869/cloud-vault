import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BrowserAppIcon({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid place-items-center rounded-lg bg-linear-to-br from-[#1E3055] to-[#14203A] text-info ring-1 ring-white/10",
        className,
      )}
    >
      <Globe className="size-1/2" />
    </span>
  );
}
