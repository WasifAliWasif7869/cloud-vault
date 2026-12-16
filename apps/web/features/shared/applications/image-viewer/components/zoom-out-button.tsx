"use client";

import { Button } from "@cloudvault/ui/components/button";
import { ZoomOutIcon } from "lucide-react";
import { MIN_ZOOM, useImageView, ZOOM_STEP } from "../lib/image-view-context";
import Hint from "@/components/shared/hint";

export default function ZoomOutButton() {
  const { zoom, zoomBy } = useImageView();

  return (
    <Hint label="Zoom out">
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Zoom out"
        disabled={zoom <= MIN_ZOOM}
        onClick={() => zoomBy(1 / ZOOM_STEP)}
      >
        <ZoomOutIcon />
      </Button>
    </Hint>
  );
}
