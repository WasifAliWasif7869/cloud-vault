import BrowserToolbar from "./browser-toolbar";
import BrowserViewport from "./browser-viewport";
import SessionBar from "./session-bar";
import TabStrip from "./tab-strip";

export default function BrowserShell() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <SessionBar />
      <TabStrip />
      <BrowserToolbar />
      <BrowserViewport />
    </div>
  );
}
