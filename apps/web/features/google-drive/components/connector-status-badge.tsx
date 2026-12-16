import { Badge } from "@cloudvault/ui/components/badge";
import { CONNECTOR_STATUS, type Connector } from "../lib/connectors";

export default function ConnectorStatusBadge({
  connector,
}: {
  connector: Connector;
}) {
  const status = CONNECTOR_STATUS[connector.status];

  return (
    <Badge variant={status.badge}>
      <span className="size-1.5 rounded-full bg-current" />
      {status.label}
    </Badge>
  );
}
