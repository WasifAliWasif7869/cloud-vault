"use client";

import { ActionMenuItem } from "@/components/shared/action-menu";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function ThemeMenuItem() {
  const { resolvedTheme, setTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  return (
    <ActionMenuItem
      onClick={() => setTheme(isLight ? "dark" : "light")}
      size="lg"
      className="w-full justify-start px-2.5"
    >
      {isLight ? <Moon /> : <Sun />}
      <span>{isLight ? "Dark appearance" : "Light appearance"}</span>
    </ActionMenuItem>
  );
}
