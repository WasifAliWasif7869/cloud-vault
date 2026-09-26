import { createContext, useContext } from "react";

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 8;
export const ZOOM_STEP = 1.25;

export interface ImageViewContextValue {
  zoom: number;
  rotation: number;
  offset: { x: number; y: number };
  zoomBy: (factor: number) => void;
  rotateBy: (degrees: number) => void;
  panBy: (dx: number, dy: number) => void;
  resetView: () => void;
}

export const ImageViewContext = createContext<ImageViewContextValue>({
  zoom: 1,
  rotation: 0,
  offset: { x: 0, y: 0 },
  zoomBy: () => {},
  rotateBy: () => {},
  panBy: () => {},
  resetView: () => {},
});

export const useImageView = () => useContext(ImageViewContext);
