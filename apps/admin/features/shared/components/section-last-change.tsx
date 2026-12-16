"use client";

import type { SettingsSection } from "@cloudvault/settings";
import { formatDate, formatRelativeTime } from "@/lib/date";
import { useAdminSettings } from "../hooks/use-admin-settings";
import { useAuditLog } from "../hooks/use-audit-log";

export default function SectionLastChange({
  section,
}: {
  section: SettingsSection;
}) {
  const { data: settings } = useAdminSettings();
  const { data } = useAuditLog({
    targetType: "settings",
    targetId: section,
    page: 1,
    pageSize: 1,
  });
  const entry = data?.entries[0];

  return (
    <span className="text-xs text-muted-foreground">
      {entry ? (
        <>
          Last updated by{" "}
          <span className="text-foreground">{entry.adminEmail}</span>{" "}
          <time
            dateTime={entry.createdAt}
            title={formatDate(entry.createdAt, "MMM d, yyyy, h:mm a")}
          >
            {formatRelativeTime(entry.createdAt)}
          </time>
        </>
      ) : (
        "No changes recorded yet"
      )}
      {settings && ` · v${settings.version}`}
    </span>
  );
}
