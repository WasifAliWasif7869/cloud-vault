import { useFeatureFlags } from "@/hooks/use-public-settings";
import { useMemo } from "react";
import { isShellAppEnabled, SHELL_APPS } from "../lib/apps";
import { WINDOW_REGISTRY } from "../lib/window-registry";

export const useWindowRegistry = () => {
  const features = useFeatureFlags();

  return useMemo(() => {
    const hiddenIds = new Set(
      SHELL_APPS.filter((app) => !isShellAppEnabled(app, features)).map(
        (app) => app.id,
      ),
    );
    return Object.fromEntries(
      Object.entries(WINDOW_REGISTRY).filter(([id]) => !hiddenIds.has(id)),
    );
  }, [features]);
};
