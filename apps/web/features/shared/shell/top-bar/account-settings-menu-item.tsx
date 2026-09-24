"use client";

import SettingsAppIcon from "@/components/icons/settings-app-icon";
import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";

const AccountSettingsApp = dynamic(
  () => import("../../applications/account-settings"),
  { ssr: false },
);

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
          meta: {
            icon: <SettingsAppIcon className="size-5" />,
            title: "Account Settings",
            color: "blue",
          },
          render: <AccountSettingsApp />,
        });
      }}
    >
      <SettingsAppIcon className="size-5" />
      <span>Account settings</span>
    </Button>
  );
}
