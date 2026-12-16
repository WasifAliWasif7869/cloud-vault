import { useAnnouncementDismissals } from "@/stores/use-announcement-dismissals";
import { useSyncExternalStore } from "react";

export const useAnnouncementDismissalsHydrated = () =>
  useSyncExternalStore(
    (onChange) => useAnnouncementDismissals.persist.onFinishHydration(onChange),
    () => useAnnouncementDismissals.persist.hasHydrated(),
    () => false,
  );
