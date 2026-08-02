"use client";

import { Button } from "@/components/ui/button";
import { useWindowsStore } from "@/stores/use-windows-store";
import { Settings } from "lucide-react";
import dynamic from "next/dynamic";

const AccountSettingsApp = dynamic(
  () => import("../applications/account-settings"),
  { ssr: false },
);

export default function AccountSettings() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const windows = useWindowsStore((state) => state.windows);
  const isAlreadyOpen = windows.some((w) => w.id === "account-settings");

  return (
    <Button
      type="button"
      size="lg"
      variant="ghost"
      className="w-full justify-start px-2.5"
      onClick={() => {
        if (isAlreadyOpen) return;
        openWindow({
          id: "account-settings",
          meta: {
            icon: <Settings className="size-5" />,
            title: "Account Settings",
            color: "blue",
          },
          render: <AccountSettingsApp />,
        });
      }}
    >
      <Settings />
      <span>Account settings</span>
    </Button>
  );
}
