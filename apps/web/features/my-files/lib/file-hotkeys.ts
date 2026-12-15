import { detectPlatform, type Hotkey } from "@tanstack/react-hotkeys";

const isMac = detectPlatform() === "mac";

export const FILE_HOTKEYS = {
  back: isMac ? ["Mod+[", "Alt+ArrowLeft"] : ["Backspace", "Alt+ArrowLeft"],
  forward: isMac ? ["Mod+]", "Alt+ArrowRight"] : ["Alt+ArrowRight"],
  parent: ["Alt+ArrowUp"],
  openInNewWindow: ["Shift+Enter"],
  refresh: ["F5"],
  trash: isMac ? ["Backspace", "Delete"] : ["Delete"],
  permanentDelete: isMac
    ? ["Mod+Backspace", "Mod+Delete"]
    : ["Shift+Delete", "Mod+Delete"],
  toggleItem: isMac ? [] : ["Mod+Space"],
  newFolder: ["Alt+N"],
  search: ["Mod+F"],
  undoTrash: ["Mod+Z"],
  help: ["Mod+/", "F1"],
} satisfies Record<string, Hotkey[]>;
