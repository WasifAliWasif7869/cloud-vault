"use client";

import { useActiveConnector } from "../../hooks/use-active-connector";
import ConnectorStatusBadge from "../connector-status-badge";
import ConnectAccountButton from "./connect-account-button";
import ConnectorActionsMenu from "./connector-actions-menu";
import ConnectorTabs from "./connector-tabs";

export default function DriveHeader() {
  const connector = useActiveConnector();

  return (
    <div className="section-header justify-between">
      <div className="flex min-w-0 items-center gap-2">
        <ConnectorTabs />
        {connector ? <ConnectorStatusBadge connector={connector} /> : null}
      </div>
      <div className="flex items-center gap-2">
        <ConnectAccountButton />
        <ConnectorActionsMenu />
      </div>
    </div>
  );
}
