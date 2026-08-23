import IconChip from "@/components/shared/icon-chip";
import { TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";
import { CONNECTOR_STATUS, type Connector } from "../lib/connectors";

export default function ConnectorNotice({
  connector,
  children,
}: {
  connector: Connector;
  children?: ReactNode;
}) {
  const status = CONNECTOR_STATUS[connector.status];

  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3">
      <IconChip tone={status.tone}>
        <TriangleAlertIcon />
      </IconChip>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground-strong">
          {connector.name}
        </span>
        <span className="text-xs text-muted-foreground">
          {connector.errorMessage ?? status.label}
        </span>
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}
