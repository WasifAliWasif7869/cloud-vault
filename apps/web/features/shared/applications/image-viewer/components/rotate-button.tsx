"use client";

import { Button } from "@cloudvault/ui/components/button";
import { RotateCcwIcon, RotateCwIcon } from "lucide-react";
import { useImageView } from "../lib/image-view-context";
import Hint from "@/components/shared/hint";

export default function RotateButton({
  direction,
}: {
  direction: "left" | "right";
}) {
  const { rotateBy } = useImageView();

  return (
    <Hint label={`Rotate ${direction}`}>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={`Rotate ${direction}`}
        onClick={() => rotateBy(direction === "left" ? -90 : 90)}
      >
        {direction === "left" ? <RotateCcwIcon /> : <RotateCwIcon />}
      </Button>
    </Hint>
  );
}
