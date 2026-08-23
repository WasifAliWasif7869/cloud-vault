"use client";

import { useGetConnectors } from "../hooks/use-get-connectors";
import { needsAttention } from "../lib/connectors";
import ConnectorNotice from "./connector-notice";
import ReconnectConnectorButton from "./reconnect-connector-button";
import SyncConnectorButton from "./sync-connector-button";

export default function ConnectorNotices() {
  const { data } = useGetConnectors();
  const connectors = (data?.connectors ?? []).filter(needsAttention);

  if (connectors.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 px-2 pt-2">
      {connectors.map((connector) => (
        <ConnectorNotice key={connector.connectorId} connector={connector}>
          {connector.requiresReauth ? (
            <ReconnectConnectorButton />
          ) : (
            <SyncConnectorButton connectorId={connector.connectorId} />
          )}
        </ConnectorNotice>
      ))}
    </div>
  );
}
