import { Separator } from "@/components/ui/separator";
import DateTime from "./date-time";
import GlobalVolume from "./global-volumne";
import NetworkIndicator from "./network-indicator";

export default function Toolbar() {
  return (
    <div className="flex gap-2 items-center">
      <div className="flex">
        <NetworkIndicator />
        <GlobalVolume />
      </div>
      <Separator orientation="vertical" />
      <DateTime />
    </div>
  );
}
