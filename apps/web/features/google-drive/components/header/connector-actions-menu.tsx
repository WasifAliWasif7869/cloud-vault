"use client";

import {
  ActionMenu,
  ActionMenuContent,
  ActionMenuItem,
  ActionMenuSeparator,
  ActionMenuTrigger,
} from "@/components/shared/action-menu";
import { Button } from "@cloudvault/ui/components/button";
import { MoreVertical, PencilIcon, RefreshCw, Unplug } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { toast } from "sonner";
import { useActiveConnector } from "../../hooks/use-active-connector";
import { useSyncConnector } from "../../hooks/use-sync-connector";
import Hint from "@/components/shared/hint";

const RenameConnectorModal = dynamic(
  () => import("../rename-connector-modal"),
  { ssr: false },
);
const DisconnectDriveModal = dynamic(
  () => import("../disconnect-drive-modal"),
  {
    ssr: false,
  },
);

export default function ConnectorActionsMenu() {
  const [dialog, setDialog] = useState<"rename" | "disconnect" | null>(null);
  const connector = useActiveConnector();
  const { mutate: sync, isPending } = useSyncConnector();

  if (!connector) return null;

  const { connectorId, name, status } = connector;

  return (
    <>
      <ActionMenu>
        <Hint label="Drive account actions">
          <ActionMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Drive actions"
              />
            }
          >
            <MoreVertical />
          </ActionMenuTrigger>
        </Hint>
        <ActionMenuContent align="end">
          <ActionMenuItem onClick={() => setDialog("rename")}>
            <PencilIcon />
            Rename
          </ActionMenuItem>
          <ActionMenuItem
            disabled={isPending || status === "syncing"}
            onClick={() =>
              sync(connectorId, {
                onSuccess: () => toast.success(`Syncing ${name}…`),
              })
            }
          >
            <RefreshCw />
            Sync now
          </ActionMenuItem>
          <ActionMenuSeparator />
          <ActionMenuItem
            variant="hover-destructive"
            onClick={() => setDialog("disconnect")}
          >
            <Unplug />
            Disconnect
          </ActionMenuItem>
        </ActionMenuContent>
      </ActionMenu>
      {dialog === "rename" ? (
        <RenameConnectorModal
          connectorId={connectorId}
          open
          setOpen={(value) => {
            if (!value) setDialog(null);
          }}
        />
      ) : null}
      {dialog === "disconnect" ? (
        <DisconnectDriveModal
          connectorId={connectorId}
          open
          setOpen={(value) => {
            if (!value) setDialog(null);
          }}
        />
      ) : null}
    </>
  );
}
