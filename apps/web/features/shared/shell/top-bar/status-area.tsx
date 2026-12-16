import { Separator } from "@cloudvault/ui/components/separator";
import DriveBadge from "./drive-badge";
import NetworkIndicator from "./network-indicator";
import NotificationsButton from "./notifications-button";
import SystemMenu from "./system-menu";

export default function StatusArea() {
  return (
    <div data-tour="status-area" className="flex items-center gap-2.5 px-3">
      <DriveBadge />
      <NetworkIndicator />
      <NotificationsButton />
      <Separator orientation="vertical" className="h-3.5" />
      <SystemMenu />
    </div>
  );
}
