import { Pause, SkipBack, SkipForward } from "lucide-react";
import DesktopFrame from "./desktop-frame";
import UploadTray from "./upload-tray";
import WindowTaskbar from "./window-taskbar";
import WindowTitleBar from "./window-titlebar";

export default function WorkspaceMockup() {
  return (
    <DesktopFrame className="flex aspect-16/10 w-full flex-col sm:aspect-video">
      <WindowTitleBar />

      <div className="relative min-h-0 grow">
        <div className="bg-surface-3 shadow-window absolute top-6 left-4 hidden w-56 -rotate-[1.5deg] overflow-hidden rounded-xl border sm:block">
          <div className="flex h-6 items-center border-b px-2 text-[10px] text-foreground-strong">
            cover.png
          </div>
          <div className="h-28 bg-linear-to-br from-file-image/40 via-folder-purple/25 to-primary/30" />
        </div>

        <div className="bg-surface-3 shadow-window absolute right-4 bottom-4 w-64 overflow-hidden rounded-xl border sm:right-16 sm:bottom-6">
          <div className="flex h-6 items-center border-b px-2 text-[10px] text-foreground-strong">
            teaser.mkv
          </div>
          <div className="h-24 bg-linear-to-br from-file-video/30 to-background" />
          <div className="flex items-center gap-2 border-t px-2 py-1.5 text-muted-foreground">
            <SkipBack className="size-3" />
            <Pause className="size-3 text-foreground-strong" />
            <SkipForward className="size-3" />
            <div className="ms-1 h-0.5 grow rounded-full bg-input/40">
              <div className="h-full w-1/3 rounded-full bg-primary" />
            </div>
            <span className="text-[9px] tabular-nums">1:12</span>
          </div>
        </div>
      </div>

      <WindowTaskbar />
      <UploadTray />
    </DesktopFrame>
  );
}
