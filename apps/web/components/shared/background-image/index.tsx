import Wallpaper from "@/components/shared/wallpaper";

export default function BackgroundImage() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <Wallpaper />
    </div>
  );
}
