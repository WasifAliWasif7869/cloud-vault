import AppWindow from "./app-window";
import UploadTray from "./upload-tray";
import WindowFileGrid from "./window-file-grid";
import WindowSidebar from "./window-sidebar";
import WindowTaskbar from "./window-taskbar";
import WindowTitleBar from "./window-titlebar";
import WindowToolbar from "./window-toolbar";

export default function HeroMockup() {
  return (
    <AppWindow className="aspect-16/10 sm:aspect-video">
      <WindowTitleBar />
      <div className="flex min-h-0 grow">
        <WindowSidebar />
        <div className="flex min-w-0 grow flex-col">
          <WindowToolbar />
          <WindowFileGrid />
        </div>
      </div>
      <WindowTaskbar />
      <UploadTray />
    </AppWindow>
  );
}
