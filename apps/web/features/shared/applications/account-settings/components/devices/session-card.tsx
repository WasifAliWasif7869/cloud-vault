import { Badge } from "@cloudvault/ui/components/badge";
import { formatDate, formatRelativeTime } from "@/lib/date";
import type { ReactNode } from "react";
import type { UserSession } from "../../hooks/use-get-sessions";
import {
  getBrowserLabel,
  getDeviceName,
  getLocationLabel,
} from "../../lib/sessions";
import SessionDeviceIcon from "./session-device-icon";

export default function SessionCard({
  session,
  children,
}: {
  session: UserSession;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3">
      <SessionDeviceIcon session={session} />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-foreground-strong">
            {getDeviceName(session.deviceDetails)}
          </span>
          {session.isCurrentSession && (
            <Badge variant="success">This device</Badge>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {getBrowserLabel(session.deviceDetails)}
        </span>
        <span className="text-xs text-muted-foreground">
          {getLocationLabel(session)} • Signed in{" "}
          {formatDate(session.createdAt, "MMM d, yyyy, h:mm a")}
        </span>
        {!session.isCurrentSession && (
          <span className="text-xs text-muted-foreground">
            Last active {formatRelativeTime(session.lastActivityAt)}
          </span>
        )}
      </div>

      {children}
    </div>
  );
}
