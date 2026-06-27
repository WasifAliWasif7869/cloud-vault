import { Image } from "@/components/shared/image";

export default function BackgroundImage() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <Image
        src="/win11.webp"
        preload
        unoptimized
        sizes="100vw"
        className="object-cover"
        alt="Windows 11 Background Image"
      />
    </div>
  );
}
