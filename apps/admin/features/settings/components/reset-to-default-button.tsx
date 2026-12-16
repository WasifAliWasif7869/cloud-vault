"use client";

import type { SettingsSection } from "@cloudvault/settings";
import { Button } from "@cloudvault/ui/components/button";
import { RotateCcwIcon } from "lucide-react";
import type { FieldValues } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import Hint from "@/components/shared/hint";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import { toCodeDefaultsTable } from "../lib/notification-defaults";

export default function ResetToDefaultButton({
  section,
}: {
  section: SettingsSection;
}) {
  const { reset, disabled } = useFormContext();
  const { data } = useAdminSettings();

  function handleReset() {
    if (!data) return;
    const defaults =
      section === "notificationDefaults"
        ? toCodeDefaultsTable(data.notificationEvents)
        : data.defaults[section];
    reset(defaults as FieldValues, { keepDefaultValues: true });
  }

  return (
    <Hint label="Fill the form with the built-in defaults. Nothing changes until you save.">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={disabled || !data}
        onClick={handleReset}
      >
        <RotateCcwIcon />
        Reset to default
      </Button>
    </Hint>
  );
}
