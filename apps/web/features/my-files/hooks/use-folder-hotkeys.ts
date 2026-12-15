import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useFilesWindow } from "@/stores/use-files-window";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { FILE_HOTKEYS } from "../lib/file-hotkeys";
import { useDocumentFilters } from "./use-documents-filters";
import { useGetDocuments } from "./use-get-documents";
import { useRefreshFiles } from "./use-refresh-files";

const FILES_WINDOW = '[data-window-id="files"]';

export function useFolderHotkeys() {
  const { filters, setParentId } = useDocumentFilters();
  const { data } = useGetDocuments();
  const { refresh } = useRefreshFiles();
  const outlet = useFilesWindow((state) => state.outlet);
  const isFocused = useWindowsStore((state) => state.focusedId === "files");
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const activitiesOpen = useActivitiesOverlay((state) => state.open);

  const run = (event: KeyboardEvent, action: () => void) => {
    const target = event.target;
    const isInFiles =
      target === document.body ||
      (target instanceof Element && target.matches(FILES_WINDOW)) ||
      (target instanceof Node && !!outlet?.contains(target));
    if (!isInFiles) return;
    event.preventDefault();
    action();
  };

  const goToParent = () => {
    if (!filters.parentId) return;
    const breadcrumbs = data?.data.breadcrumbs ?? [];
    setParentId(breadcrumbs.at(-2)?.id ?? null, filters.connectorId);
  };

  useHotkeys(
    [
      ...FILE_HOTKEYS.parent.map((hotkey) => ({
        hotkey,
        callback: (event: KeyboardEvent) => run(event, goToParent),
      })),
      ...FILE_HOTKEYS.refresh.map((hotkey) => ({
        hotkey,
        callback: (event: KeyboardEvent) => run(event, () => void refresh()),
      })),
    ],
    {
      enabled: isFocused && !keyboardCaptured && !activitiesOpen,
      preventDefault: false,
      stopPropagation: false,
      ignoreInputs: true,
    },
  );
}
