"use client";

import { Button } from "@cloudvault/ui/components/button";
import { useAppLauncher } from "@/features/shared/shell/hooks/use-app-launcher";
import type { ShellApp } from "@/features/shared/shell/lib/apps";
import { ArrowUpRightIcon } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";

export default function ActionButton({
  app,
  section,
  label,
}: {
  app: ShellApp;
  section: string | null;
  label: string;
}) {
  const { activate } = useAppLauncher(app);
  const [, setSettingsSection] = useQueryState("settings", parseAsString);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        if (section) await setSettingsSection(section);
        activate();
      }}
    >
      {label}
      <ArrowUpRightIcon />
    </Button>
  );
}
