"use client";

import { Button } from "@cloudvault/ui/components/button";
import { ZoomInIcon } from "lucide-react";
import { MAX_ZOOM, useImageView, ZOOM_STEP } from "../lib/image-view-context";
import Hint from "@/components/shared/hint";

export default function ZoomInButton() {
  const { zoom, zoomBy } = useImageView();

  return (
    <Hint label="Zoom in">
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label="Zoom in"
        disabled={zoom >= MAX_ZOOM}
        onClick={() => zoomBy(ZOOM_STEP)}
      >
        <ZoomInIcon />
      </Button>
    </Hint>
  );
}
