"use client";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useDocumentSelection } from "@/stores/use-document-selection";
import { useNavigationStack } from "@/stores/use-navigation-stack";
import { useHotkey } from "@tanstack/react-hotkeys";
import { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function NavigationStack() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams().toString();
  const { pushPath, setCurrentIndex, stack, currentIndex } = useNavigationStack(
    (state) => state,
  );
  const activeIndex = useDocumentSelection((state) => state.activeIndex);
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const url = (
    searchParams ? `${pathname}?${searchParams}` : pathname
  ) as Route;

  useHotkey(
    "Backspace",
    () => {
      const previousPath = stack[currentIndex - 1];
      if (!previousPath) return;
      setCurrentIndex(currentIndex - 1);
      router.push(previousPath);
    },
    {
      enabled: activeIndex === null && !keyboardCaptured,
      conflictBehavior: "allow",
    },
  );

  useEffect(() => {
    pushPath(url);
  }, [url, pushPath]);
  return null;
}
