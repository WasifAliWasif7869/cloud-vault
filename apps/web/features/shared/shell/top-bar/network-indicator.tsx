import { useOnline } from "@/hooks/use-online";
import { GlobeOff, Wifi } from "lucide-react";

export default function NetworkIndicator() {
  const isOnline = useOnline();

  return (
    <span title={isOnline ? "Online" : "Offline"}>
      {isOnline ? (
        <Wifi className="size-3.5" />
      ) : (
        <GlobeOff className="size-3.5" />
      )}
    </span>
  );
}
