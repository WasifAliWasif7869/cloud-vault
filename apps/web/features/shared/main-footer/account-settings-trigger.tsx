"use client";

import SettingsAppIcon from "@/components/icons/settings-app-icon";
import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";
import dynamic from "next/dynamic";

const AccountSettings = dynamic(
  () => import("../applications/account-settings"),
  { ssr: false },
);

export default function AccountSettingsTrigger() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const windows = useWindowsStore((state) => state.windows);
  const isAlreadyOpen = windows.some((w) => w.id === "account-settings");

  return (
    <Button
      variant="ghost"
      className="p-0"
      onClick={() => {
        if (isAlreadyOpen) return;
        openWindow({
          id: "account-settings",
          meta: {
            icon: <SettingsAppIcon className="size-7" />,
            title: "Account Settings",
            color: "blue",
          },
          render: <AccountSettings />,
        });
      }}
    >
      <SettingsAppIcon className="size-10" />
    </Button>
  );
}
