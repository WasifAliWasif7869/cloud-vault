"use client";
import { useNavigationStack } from "@/stores/use-navigation-stack";
import { useHotkey } from "@tanstack/react-hotkeys";
import { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function NavigationStack() {
  const pathname = usePathname() as Route;
  const router = useRouter();
  const searchParams = useSearchParams().toString();
  const { pushPath, goBack, stack, currentIndex } = useNavigationStack(
    (state) => state,
  );

  useHotkey("Backspace", () => {
    const url = stack[currentIndex - 1];
    if (url) {
      goBack();
      router.push(url);
    }
  });

  useEffect(() => {
    pushPath(pathname, searchParams);
  }, [pathname, searchParams, pushPath]);
  return null;
}
