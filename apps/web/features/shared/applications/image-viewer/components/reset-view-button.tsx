"use client";

import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import { useImageView } from "../lib/image-view-context";

export default function ResetViewButton() {
  const { zoom, rotation, offset, resetView } = useImageView();
  const untouched =
    zoom === 1 && rotation === 0 && offset.x === 0 && offset.y === 0;

  return (
    <Hint label="Reset zoom and rotation">
      <Button
        size="sm"
        variant="ghost"
        aria-label={`Zoom ${Math.round(zoom * 100)}%, reset view`}
        disabled={untouched}
        onClick={resetView}
        className="min-w-14 tabular-nums disabled:opacity-100"
      >
        {Math.round(zoom * 100)}%
      </Button>
    </Hint>
  );
}
