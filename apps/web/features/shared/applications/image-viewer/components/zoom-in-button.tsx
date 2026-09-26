"use client";

import { Button } from "@/components/ui/button";
import { ZoomInIcon } from "lucide-react";
import { MAX_ZOOM, useImageView, ZOOM_STEP } from "../lib/image-view-context";

export default function ZoomInButton() {
  const { zoom, zoomBy } = useImageView();

  return (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label="Zoom in"
      disabled={zoom >= MAX_ZOOM}
      onClick={() => zoomBy(ZOOM_STEP)}
    >
      <ZoomInIcon />
    </Button>
  );
}
