"use client";

import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();

  return (
    <ActionMenu>
      <ActionMenuTrigger
        aria-label="Toggle theme"
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <Sun className="dark:hidden" />
        <Moon className="hidden dark:block" />
      </ActionMenuTrigger>
      <ActionMenuContent alignOffset={10} sideOffset={12}>
        <ActionMenuItem
          onClick={() => setTheme("light")}
          className={cn(
            resolvedTheme === "light" &&
              "bg-secondary text-secondary-foreground",
          )}
        >
          <Sun />
          <span>Light</span>
        </ActionMenuItem>
        <ActionMenuItem
          onClick={() => setTheme("dark")}
          className={cn(
            resolvedTheme === "dark" &&
              "bg-secondary text-secondary-foreground",
          )}
        >
          <Moon />
          <span>Dark</span>
        </ActionMenuItem>
      </ActionMenuContent>
    </ActionMenu>
  );
}
