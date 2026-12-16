"use client";

import SettingsAppIcon from "@/components/icons/settings-app-icon";
import { Button } from "@cloudvault/ui/components/button";
import { useWindowsStore } from "@/stores/use-windows-store";

export default function AccountSettingsMenuItem() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const activateWindow = useWindowsStore((state) => state.activateWindow);
  const isOpen = useWindowsStore((state) =>
    Boolean(state.byId["account-settings"]),
  );

  return (
    <Button
      type="button"
      size="lg"
      variant="ghost"
      className="w-full justify-start px-2.5"
      onClick={() => {
        if (isOpen) return activateWindow("account-settings");
        openWindow({
          id: "account-settings",
          meta: { title: "Account Settings", color: "blue" },
        });
      }}
    >
      <SettingsAppIcon className="size-5" />
      <span>Account settings</span>
    </Button>
  );
}
