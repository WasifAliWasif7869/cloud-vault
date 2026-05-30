import NextImage, { type ImageProps as NextImageProps } from "next/image";

type ImageProps = Omit<
  NextImageProps,
  "src" | "alt" | "fill" | "width" | "height"
> & {
  src: string;
  alt?: string;
};

export function Image({
  src,
  alt = "",
  sizes = "100vw",
  unoptimized,
  ...props
}: ImageProps) {
  const isBlobOrData = src.startsWith("blob:") || src.startsWith("data:");
  return (
    <NextImage
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={unoptimized ?? isBlobOrData}
      {...props}
    />
  );
}
