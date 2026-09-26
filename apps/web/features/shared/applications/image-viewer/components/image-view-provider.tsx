"use client";

import { PropsWithChildren, useState } from "react";
import {
  ImageViewContext,
  MAX_ZOOM,
  MIN_ZOOM,
} from "../lib/image-view-context";

export default function ImageViewProvider({ children }: PropsWithChildren) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  return (
    <ImageViewContext.Provider
      value={{
        zoom,
        rotation,
        offset,
        zoomBy: (factor) =>
          setZoom((current) =>
            Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current * factor)),
          ),
        rotateBy: (degrees) => setRotation((current) => current + degrees),
        panBy: (dx, dy) =>
          setOffset((current) => ({ x: current.x + dx, y: current.y + dy })),
        resetView: () => {
          setZoom(1);
          setRotation(0);
          setOffset({ x: 0, y: 0 });
        },
      }}
    >
      {children}
    </ImageViewContext.Provider>
  );
}
