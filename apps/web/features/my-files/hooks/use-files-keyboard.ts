import { DocumentItem } from "@/features/shared/types/documents";
import { useBrowserStore } from "@/stores/use-browser-store";
import {
  EMPTY_SELECTION,
  useDocumentSelection,
} from "@/stores/use-document-selection";
import { useFilesWindow } from "@/stores/use-files-window";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useHotkeys, UseHotkeyDefinition } from "@tanstack/react-hotkeys";
import { RefObject, useEffect, useEffectEvent, useRef } from "react";
import { FILE_HOTKEYS } from "../lib/file-hotkeys";
import { useDocumentFilters } from "./use-documents-filters";
import { useDocumentsSection } from "./use-documents-section";
import { useGetDocuments } from "./use-get-documents";
import { useOpenDocument } from "./use-open-document";
import { useSelectionLocation } from "./use-selection-location";

type MoveMode = "select" | "extend" | "focus";
type MoveKey =
  "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Home" | "End";

const TYPE_AHEAD_RESET_MS = 1000;

export function useFilesKeyboard({
  files,
  containerRef,
  getColumnCount,
  enabled,
  onStartEditing,
  onDelete,
  onPermanentDelete,
}: {
  files: DocumentItem[];
  containerRef: RefObject<HTMLElement | null>;
  getColumnCount?: () => number;
  enabled: boolean;
  onStartEditing: (documentId: string) => void;
  onDelete: (documentIds: string[]) => void;
  onPermanentDelete: (documentIds: string[]) => void;
}) {
  const location = useSelectionLocation();
  const { isTrashed } = useDocumentsSection();
  const { filters, setParentId } = useDocumentFilters();
  const { data, refetch } = useGetDocuments();
  const openDocument = useOpenDocument();
  const outlet = useFilesWindow((state) => state.outlet);
  const isFocused = useWindowsStore((state) => state.focusedId === "files");
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const typeAhead = useRef({ buffer: "", at: 0 });
  const isActive = enabled && isFocused && !keyboardCaptured;
  const orderedIds = files.map((document) => document.documentId);
  const lastIndex = orderedIds.length - 1;

  const getSelection = () =>
    useDocumentSelection.getState().byLocation[location] ?? EMPTY_SELECTION;

  const getCursorIndex = () => {
    const { cursorId } = getSelection();
    return cursorId ? orderedIds.indexOf(cursorId) : -1;
  };

  const ownsEvent = (event: KeyboardEvent) => {
    const target = event.target;
    if (target === document.body) return true;
    if (!(target instanceof Element)) return false;
    const isControl = !!target.closest("a, button");
    if (isControl && (event.key === "Enter" || event.key === " ")) return false;
    if (containerRef.current?.contains(target)) return true;
    return isControl && !!outlet?.contains(target);
  };

  const releaseControlFocus = () => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.closest("a, button")) {
      active.blur();
    }
  };

  const run = (event: KeyboardEvent, action: () => void) => {
    if (!ownsEvent(event)) return;
    event.preventDefault();
    releaseControlFocus();
    action();
  };

  const moveTo = (mode: MoveMode, index: number) => {
    const id = orderedIds[Math.min(Math.max(index, 0), lastIndex)];
    if (!id) return;
    const { selectOnly, selectRange, setCursor } =
      useDocumentSelection.getState();
    if (mode === "extend") selectRange(location, id, orderedIds);
    else if (mode === "focus") setCursor(location, id);
    else selectOnly(location, id);
    containerRef.current
      ?.querySelector(`[data-document="${CSS.escape(id)}"]`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const targetIndex = (key: MoveKey, index: number) => {
    const columns = getColumnCount?.() ?? 1;
    switch (key) {
      case "Home":
        return 0;
      case "End":
        return lastIndex;
      case "ArrowLeft":
        return index - 1;
      case "ArrowRight":
        return index + 1;
      case "ArrowUp":
        return index - columns >= 0 ? index - columns : index;
      case "ArrowDown": {
        if (index + columns <= lastIndex) return index + columns;
        const isLastRow =
          Math.floor(index / columns) === Math.floor(lastIndex / columns);
        return isLastRow ? index : lastIndex;
      }
    }
  };

  const move = (mode: MoveMode, key: MoveKey) => {
    const index = getCursorIndex();
    const isJump = key === "Home" || key === "End";
    moveTo(mode, index === -1 && !isJump ? 0 : targetIndex(key, index));
  };

  const moveKeys: MoveKey[] = getColumnCount
    ? ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"]
    : ["ArrowUp", "ArrowDown", "Home", "End"];

  const moveHotkeys = moveKeys.flatMap((key): UseHotkeyDefinition[] => [
    { hotkey: key, callback: (event) => run(event, () => move("select", key)) },
    {
      hotkey: `Shift+${key}`,
      callback: (event) => run(event, () => move("extend", key)),
    },
    {
      hotkey: `Mod+${key}`,
      callback: (event) => run(event, () => move("focus", key)),
    },
  ]);

  const openSelection = () => {
    const { ids, cursorId } = getSelection();
    const targetId =
      cursorId && ids.has(cursorId)
        ? cursorId
        : orderedIds.find((id) => ids.has(id));
    const document = files.find((file) => file.documentId === targetId);
    if (document) openDocument(document);
  };

  const addCursorToSelection = (toggleOff: boolean) => {
    const { ids, cursorId } = getSelection();
    if (!cursorId || (!toggleOff && ids.has(cursorId))) return;
    useDocumentSelection.getState().toggle(location, cursorId);
  };

  const renameCursor = () => {
    const { ids, cursorId } = getSelection();
    if (cursorId && ids.has(cursorId)) onStartEditing(cursorId);
  };

  const getSelectedIds = () => {
    const { ids } = getSelection();
    return orderedIds.filter((id) => ids.has(id));
  };

  const permanentlyDeleteSelection = () => {
    const targets = getSelectedIds();
    if (targets.length > 0) onPermanentDelete(targets);
  };

  const deleteSelection = () => {
    const { ids } = getSelection();
    const targets = getSelectedIds();
    if (targets.length === 0) return;
    onDelete(targets);
    if (isTrashed) return;
    const lastTargetIndex = orderedIds.indexOf(targets[targets.length - 1]);
    const survivors = orderedIds.filter((id) => !ids.has(id));
    const nextId =
      orderedIds.slice(lastTargetIndex + 1).find((id) => !ids.has(id)) ??
      survivors.at(-1);
    const { selectOnly, clear } = useDocumentSelection.getState();
    if (nextId) selectOnly(location, nextId);
    else clear(location);
  };

  const goToParent = () => {
    if (!filters.parentId) return;
    const breadcrumbs = data?.data.breadcrumbs ?? [];
    setParentId(breadcrumbs.at(-2)?.id ?? null, filters.connectorId);
  };

  useHotkeys(
    [
      ...moveHotkeys,
      { hotkey: "Enter", callback: (event) => run(event, openSelection) },
      {
        hotkey: "Space",
        callback: (event) => run(event, () => addCursorToSelection(false)),
      },
      ...FILE_HOTKEYS.toggleItem.map((hotkey) => ({
        hotkey,
        callback: (event: KeyboardEvent) =>
          run(event, () => addCursorToSelection(true)),
      })),
      { hotkey: "F2", callback: (event) => run(event, renameCursor) },
      {
        hotkey: "Mod+A",
        callback: (event) =>
          run(event, () =>
            useDocumentSelection.getState().selectAll(location, orderedIds),
          ),
        options: { ignoreInputs: true },
      },
      ...FILE_HOTKEYS.trash.map((hotkey) => ({
        hotkey,
        callback: (event: KeyboardEvent) => run(event, deleteSelection),
      })),
      ...FILE_HOTKEYS.permanentDelete.map((hotkey) => ({
        hotkey,
        callback: (event: KeyboardEvent) =>
          run(event, permanentlyDeleteSelection),
      })),
      ...FILE_HOTKEYS.parent.map((hotkey) => ({
        hotkey,
        callback: (event: KeyboardEvent) => run(event, goToParent),
      })),
      { hotkey: "F5", callback: (event) => run(event, () => void refetch()) },
    ],
    { enabled: isActive, preventDefault: false, stopPropagation: false },
  );

  const onTypeAhead = useEffectEvent((event: KeyboardEvent) => {
    const isModified = event.ctrlKey || event.metaKey || event.altKey;
    if (!event.key || event.key.length !== 1 || event.key === " " || isModified)
      return;
    if (!ownsEvent(event)) return;
    releaseControlFocus();
    const state = typeAhead.current;
    const character = event.key.toLowerCase();
    state.buffer =
      event.timeStamp - state.at > TYPE_AHEAD_RESET_MS
        ? character
        : state.buffer + character;
    state.at = event.timeStamp;
    const isCycling = [...state.buffer].every(
      (char) => char === state.buffer[0],
    );
    const prefix = isCycling ? character : state.buffer;
    const start = Math.max(getCursorIndex() + (isCycling ? 1 : 0), 0);
    for (let offset = 0; offset < files.length; offset++) {
      const index = (start + offset) % files.length;
      if (files[index].name.toLowerCase().startsWith(prefix)) {
        moveTo("select", index);
        return;
      }
    }
  });

  useEffect(() => {
    if (!isActive) return;
    document.addEventListener("keydown", onTypeAhead);
    return () => document.removeEventListener("keydown", onTypeAhead);
  }, [isActive]);
}
