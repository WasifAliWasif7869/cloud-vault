"use client";

import { Image } from "@cloudvault/ui/components/image";
import { PointerEvent, useState, WheelEvent } from "react";
import { DocumentItem } from "../../../types/documents";
import { useImageView, ZOOM_STEP } from "../lib/image-view-context";

export default function ImageCanvas({ document }: { document: DocumentItem }) {
  const { zoom, rotation, offset, zoomBy, panBy } = useImageView();
  const [dragging, setDragging] = useState(false);
  const quarterTurned = Math.abs(rotation / 90) % 2 === 1;

  const handleWheel = (event: WheelEvent) => {
    zoomBy(event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP);
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (zoom <= 1) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (dragging) panBy(event.movementX, event.movementY);
  };

  return (
    <div
      className="@container-size relative min-h-0 grow overflow-hidden data-pannable:cursor-grab data-dragging:cursor-grabbing"
      data-pannable={zoom > 1 || undefined}
      data-dragging={dragging || undefined}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <div
        data-quarter-turned={quarterTurned || undefined}
        data-dragging={dragging || undefined}
        className="absolute top-1/2 left-1/2 h-[100cqh] w-[100cqw] transition-transform duration-(--duration-normal) ease-out-quad data-dragging:transition-none data-quarter-turned:h-[100cqw] data-quarter-turned:w-[100cqh]"
        style={{
          transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${zoom})`,
        }}
      >
        <Image
          src={document.fileUri!}
          alt={document.name}
          unoptimized
          draggable={false}
          className="object-contain select-none"
        />
      </div>
    </div>
  );
}
