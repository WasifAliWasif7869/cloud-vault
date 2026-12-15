import { FILE_HOTKEYS } from "@/features/my-files/lib/file-hotkeys";

export interface Shortcut {
  label: string;
  keys: string[];
}

export const SHORTCUT_GROUPS: { title: string; shortcuts: Shortcut[] }[] = [
  {
    title: "Navigation",
    shortcuts: [
      { label: "Open selected item", keys: ["Enter"] },
      { label: "Open in new window", keys: FILE_HOTKEYS.openInNewWindow },
      { label: "Go back", keys: FILE_HOTKEYS.back },
      { label: "Go forward", keys: FILE_HOTKEYS.forward },
      { label: "Go to parent folder", keys: FILE_HOTKEYS.parent },
      { label: "Refresh", keys: FILE_HOTKEYS.refresh },
      { label: "Search", keys: FILE_HOTKEYS.search },
      { label: "Keyboard shortcuts", keys: FILE_HOTKEYS.help },
    ],
  },
  {
    title: "Selection",
    shortcuts: [
      { label: "Move and select", keys: ["ArrowUp", "ArrowDown"] },
      {
        label: "Move across the grid",
        keys: ["ArrowLeft", "ArrowRight"],
      },
      { label: "First / last item", keys: ["Home", "End"] },
      { label: "Extend selection", keys: ["Shift+ArrowUp", "Shift+ArrowDown"] },
      {
        label: "Move focus without selecting",
        keys: ["Mod+ArrowUp", "Mod+ArrowDown"],
      },
      { label: "Select focused item", keys: ["Space"] },
      { label: "Toggle focused item", keys: FILE_HOTKEYS.toggleItem },
      { label: "Select all", keys: ["Mod+A"] },
      { label: "Jump to item by name", keys: ["A-Z"] },
    ],
  },
  {
    title: "Mouse",
    shortcuts: [
      { label: "Toggle an item", keys: ["Mod+Click"] },
      { label: "Select a range", keys: ["Shift+Click"] },
      { label: "Add a range", keys: ["Mod+Shift+Click"] },
      { label: "Box select", keys: ["Drag"] },
      { label: "Open", keys: ["Double-click"] },
    ],
  },
  {
    title: "Files",
    shortcuts: [
      { label: "New folder", keys: FILE_HOTKEYS.newFolder },
      { label: "Rename", keys: ["F2"] },
      { label: "Move to trash", keys: FILE_HOTKEYS.trash },
      { label: "Delete permanently", keys: FILE_HOTKEYS.permanentDelete },
      { label: "Undo move to trash", keys: FILE_HOTKEYS.undoTrash },
    ],
  },
];
