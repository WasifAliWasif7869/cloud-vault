"use client";
import { FILE_HOTKEYS } from "@/features/my-files/lib/file-hotkeys";
import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useFilesWindow } from "@/stores/use-files-window";
import { useNavigationStack } from "@/stores/use-navigation-stack";
import { useWindowsStore } from "@/stores/use-windows-store";
import { HotkeyCallback, useHotkeys } from "@tanstack/react-hotkeys";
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
  const outlet = useFilesWindow((state) => state.outlet);
  const isFilesFocused = useWindowsStore(
    (state) => state.focusedId === "files",
  );
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const activitiesOpen = useActivitiesOverlay((state) => state.open);
  const url = (
    searchParams ? `${pathname}?${searchParams}` : pathname
  ) as Route;

  const goTo =
    (index: number): HotkeyCallback =>
    (event) => {
      const target = event.target;
      const isInFiles =
        target === document.body ||
        (target instanceof Element &&
          target.matches('[data-window-id="files"]')) ||
        (target instanceof Node && !!outlet?.contains(target));
      if (!isInFiles) return;
      event.preventDefault();
      const path = stack[index];
      if (!path) return;
      setCurrentIndex(index);
      router.push(path);
    };

  useHotkeys(
    [
      ...FILE_HOTKEYS.back.map((hotkey) => ({
        hotkey,
        callback: goTo(currentIndex - 1),
      })),
      ...FILE_HOTKEYS.forward.map((hotkey) => ({
        hotkey,
        callback: goTo(currentIndex + 1),
      })),
    ],
    {
      enabled: isFilesFocused && !keyboardCaptured && !activitiesOpen,
      preventDefault: false,
      ignoreInputs: true,
    },
  );

  useEffect(() => {
    pushPath(url);
  }, [url, pushPath]);
  return null;
}
