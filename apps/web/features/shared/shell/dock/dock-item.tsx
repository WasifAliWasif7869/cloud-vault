"use client";

import Hint from "@/components/shared/hint";
import { Button, type ButtonProps } from "@cloudvault/ui/components/button";
import { ReactNode } from "react";

const MAX_PIPS = 4;

interface DockItemProps {
  label: string;
  icon: ReactNode;
  running?: boolean;
  windowCount?: number;
  focused?: boolean;
  onClick?: () => void;
  render?: ButtonProps["render"];
}

export default function DockItem({
  label,
  icon,
  running,
  windowCount = 0,
  focused,
  onClick,
  render,
}: DockItemProps) {
  return (
    <div className="group relative flex flex-col items-center">
      <Hint label={label} side="right">
        <Button
          variant="ghost"
          aria-label={label}
          onClick={onClick}
          nativeButton={!render}
          render={render}
          data-focused={focused || undefined}
          className="hover:bg-dock-hover data-focused:bg-dock-hover size-12 rounded-2xl p-0 text-foreground [&_svg]:size-6"
        >
          {icon}
        </Button>
      </Hint>
      {running === undefined ? null : windowCount > 1 ? (
        <span aria-hidden className="mt-1 flex h-1 gap-0.5">
          {Array.from({ length: Math.min(windowCount, MAX_PIPS) }, (_, i) => (
            <span key={i} className="bg-dock-indicator size-1 rounded-full" />
          ))}
        </span>
      ) : (
        <span
          data-active={running || undefined}
          aria-hidden
          className="bg-dock-indicator-inactive data-active:bg-dock-indicator mt-1 h-1 w-1 rounded-full transition-[width,background-color] duration-(--duration-fast) ease-out-quad data-active:w-3.5"
        />
      )}
    </div>
  );
}
