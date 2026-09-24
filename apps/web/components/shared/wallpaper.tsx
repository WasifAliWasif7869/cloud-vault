import { cn } from "@/lib/utils";

export default function Wallpaper({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("bg-wallpaper-gradient absolute inset-0", className)}
    >
      <svg className="size-full opacity-[0.035] mix-blend-overlay">
        <filter id="wallpaper-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" />
        </filter>
        <rect width="100%" height="100%" filter="url(#wallpaper-grain)" />
      </svg>
    </div>
  );
}
