import { useWindowsStore } from "@/stores/use-windows-store";
import { useSyncExternalStore } from "react";

export const useWindowsHydrated = () =>
  useSyncExternalStore(
    useWindowsStore.persist.onFinishHydration,
    useWindowsStore.persist.hasHydrated,
    () => false,
  );
