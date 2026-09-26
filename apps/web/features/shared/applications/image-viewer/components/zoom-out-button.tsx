"use client";

import { Button } from "@/components/ui/button";
import { ZoomOutIcon } from "lucide-react";
import { MIN_ZOOM, useImageView, ZOOM_STEP } from "../lib/image-view-context";

export default function ZoomOutButton() {
  const { zoom, zoomBy } = useImageView();

  return (
    <Button
      size="icon-sm"
      variant="ghost"
      aria-label="Zoom out"
      disabled={zoom <= MIN_ZOOM}
      onClick={() => zoomBy(1 / ZOOM_STEP)}
    >
      <ZoomOutIcon />
    </Button>
  );
}
