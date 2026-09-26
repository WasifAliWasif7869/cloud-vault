"use client";

import { useState, type ReactNode } from "react";
import { isMediaCdnUrl } from "@/lib/media-cdn";
import NextImage, { type ImageProps as NextImageProps } from "next/image";

type ImageProps = Omit<
  NextImageProps,
  "src" | "alt" | "fill" | "width" | "height" | "children"
> & {
  src: string;
  alt?: string;
  children?: ReactNode;
  width?: number;
  height?: number;
};

export function Image({
  src,
  alt = "",
  sizes = "100vw",
  unoptimized,
  children,
  onError,
  ...props
}: ImageProps) {
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const isBlobOrData = src.startsWith("blob:") || src.startsWith("data:");
  const isEdgeAuthenticated = isMediaCdnUrl(src);

  if (erroredSrc === src && children !== undefined) return <>{children}</>;

  return (
    <NextImage
      src={src}
      alt={alt}
      fill={!props.width && !props.height}
      sizes={sizes}
      unoptimized={unoptimized || isBlobOrData || isEdgeAuthenticated}
      onError={(event) => {
        setErroredSrc(src);
        onError?.(event);
      }}
      {...props}
    />
  );
}
