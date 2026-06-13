import { Button } from "@/components/ui/button";
import { useOnline } from "@/hooks/use-online";
import { GlobeOff, Wifi } from "lucide-react";

export default function NetworkIndicator() {
  const isOnline = useOnline();

  return (
    <Button size="xs" variant="ghost">
      {isOnline ? <Wifi className="size-4" /> : <GlobeOff className="size-4" />}
    </Button>
  );
}
