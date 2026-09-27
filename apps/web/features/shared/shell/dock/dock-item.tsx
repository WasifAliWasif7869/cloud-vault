"use client";

import Hint from "@/components/shared/hint";
import { Button, type ButtonProps } from "@/components/ui/button";
import { ReactNode } from "react";

interface DockItemProps {
  label: string;
  icon: ReactNode;
  running?: boolean;
  focused?: boolean;
  onClick?: () => void;
  render?: ButtonProps["render"];
}

export default function DockItem({
  label,
  icon,
  running,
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
      <span
        data-active={running || undefined}
        aria-hidden
        className="bg-dock-indicator-inactive data-active:bg-dock-indicator mt-1 h-1 w-1 rounded-full transition-[width,background-color] duration-(--duration-fast) ease-out-quad data-active:w-3.5"
      />
    </div>
  );
}
