import { useShellLayout } from "@/stores/use-shell-layout";
import { useSyncExternalStore } from "react";

export const useShellLayoutHydrated = () =>
  useSyncExternalStore(
    useShellLayout.persist.onFinishHydration,
    useShellLayout.persist.hasHydrated,
    () => false,
  );
