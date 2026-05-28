"use client";

import { ThemeProvider, useTheme } from "next-themes";
import React, { useEffect } from "react";

function SyncSystemTheme() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    if (theme === "system" && resolvedTheme) {
      setTheme(resolvedTheme);
    }
  }, [theme, resolvedTheme, setTheme]);

  return null;
}

export default function NextThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider enableSystem attribute="class" defaultTheme="system">
      <SyncSystemTheme />
      {children}
    </ThemeProvider>
  );
}
