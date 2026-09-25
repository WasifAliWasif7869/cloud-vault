import { Check } from "lucide-react";
import type { ReactNode } from "react";

export default function PickerRow({
  icon,
  name,
  meta,
  selected,
  disabled,
  onActivate,
  children,
}: {
  icon: ReactNode;
  name: string;
  meta?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onActivate?: () => void;
  children?: ReactNode;
}) {
  return (
    <li
      data-selected={selected || undefined}
      data-disabled={disabled || undefined}
      className="group/row flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors duration-(--duration-fast) ease-out-quad hover:bg-accent data-disabled:opacity-45 data-disabled:hover:bg-transparent data-selected:bg-primary/15 data-selected:hover:bg-primary/20"
    >
      <button
        type="button"
        disabled={disabled}
        aria-pressed={selected}
        onClick={onActivate}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed"
      >
        <span className="grid size-9 shrink-0 place-items-center [&_svg]:size-8">
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-foreground-strong">
            {name}
          </span>
          {meta ? (
            <span className="block truncate text-xs text-muted-foreground">
              {meta}
            </span>
          ) : null}
        </span>
        <Check className="size-4 shrink-0 text-primary-text opacity-0 group-data-selected/row:opacity-100" />
      </button>
      {children}
    </li>
  );
}
