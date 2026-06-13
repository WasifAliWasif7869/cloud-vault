import { Button } from "@/components/ui/button";
import { Volume2Icon } from "lucide-react";
import React from "react";

export default function GlobalVolume() {
  return (
    <Button size="xs" variant="ghost">
      <Volume2Icon />
    </Button>
  );
}
