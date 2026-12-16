import { useFeatureFlags } from "@/hooks/use-public-settings";
import { isShellAppEnabled, SHELL_APPS } from "../lib/apps";

export const useShellApps = () => {
  const features = useFeatureFlags();
  return SHELL_APPS.filter((app) => isShellAppEnabled(app, features));
};
