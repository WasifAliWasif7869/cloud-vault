"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useAppLauncher } from "@/features/shared/shell/hooks/use-app-launcher";
import { SHELL_APPS } from "@/features/shared/shell/lib/apps";
import { ArrowUpRightIcon } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";

const ACCOUNT_SETTINGS_APP = SHELL_APPS.find(
  ({ id }) => id === "account-settings",
)!;

export default function UpgradePlanButton() {
  const { activate } = useAppLauncher(ACCOUNT_SETTINGS_APP);
  const [, setSettingsSection] = useQueryState("settings", parseAsString);

  return (
    <Button
      type="button"
      variant="brand"
      size="sm"
      className="mt-2"
      onClick={async () => {
        await setSettingsSection("plan");
        activate();
      }}
    >
      See plans
      <ArrowUpRightIcon />
    </Button>
  );
}
