"use client";

import { formatRelativeTime } from "@/lib/date";
import { useAdminSettings } from "../hooks/use-admin-settings";

export default function SettingsMeta() {
  const { data } = useAdminSettings();
  if (!data) return null;

  return (
    <span className="text-xs text-muted-foreground">
      Version {data.version}
      {data.updatedAt &&
        ` · last saved ${formatRelativeTime(data.updatedAt)}${data.updatedBy ? ` by ${data.updatedBy.name}` : ""}`}
    </span>
  );
}
