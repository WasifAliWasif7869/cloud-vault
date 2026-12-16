"use client";

import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@cloudvault/ui/components/input-group";
import { FILE_HOTKEYS } from "@/features/my-files/lib/file-hotkeys";
import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { useBrowserStore } from "@/stores/use-browser-store";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { Search, X } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";
import { useRef, useState } from "react";

const SEARCH_DEBOUNCE_MS = 300;

export default function SearchToggle() {
  const [open, setOpen] = useState(false);
  const [search, setSearchQuery] = useQueryState(
    "search",
    parseAsString.withDefault(""),
  );
  const [draft, setDraft] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const commitTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isFilesFocused = useWindowsStore(
    (state) => state.focusedId === "files",
  );
  const keyboardCaptured = useBrowserStore((state) => state.keyboardCaptured);
  const activitiesOpen = useActivitiesOverlay((state) => state.open);

  const value = draft ?? search;
  const isOpen = open || !!value;

  const expand = () => {
    setOpen(true);
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  const changeSearch = (next: string) => {
    setDraft(next);
    clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => {
      void setSearchQuery(next || null);
      setDraft(null);
    }, SEARCH_DEBOUNCE_MS);
  };

  const clearSearch = () => {
    clearTimeout(commitTimer.current);
    setDraft(null);
    void setSearchQuery(null);
    setOpen(false);
  };

  useHotkeys(
    FILE_HOTKEYS.search.map((hotkey) => ({
      hotkey,
      callback: expand,
    })),
    { enabled: isFilesFocused && !keyboardCaptured && !activitiesOpen },
  );

  return (
    <InputGroup
      data-open={isOpen || undefined}
      className="h-7 w-7 shrink-0 overflow-hidden border-transparent transition-[width,border-color,background-color] duration-(--duration-normal) ease-out-quad dark:bg-transparent data-open:w-48 data-open:border-input data-open:dark:bg-input/30"
    >
      <InputGroupAddon align="inline-start" className="pl-0 has-[>button]:ml-0">
        <Hint label="Search files" shortcut={FILE_HOTKEYS.search[0]}>
          <Button
            variant="ghost"
            size="icon-sm"
            className="size-6.5"
            aria-label="Search files"
            onClick={expand}
          >
            <Search />
          </Button>
        </Hint>
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        className="text-xs h-auto text-foreground-strong placeholder:text-muted-foreground"
        placeholder="Search Files"
        tabIndex={isOpen ? undefined : -1}
        aria-label="Search files"
        value={value}
        onChange={(e) => changeSearch(e.target.value)}
        onBlur={() => {
          if (!value) setOpen(false);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.stopPropagation();
          clearSearch();
          inputRef.current?.blur();
        }}
      />
      {isOpen ? (
        <InputGroupAddon align="inline-end">
          <Hint label="Clear search">
            <Button
              variant="ghost"
              size="icon-sm"
              className="size-6"
              aria-label="Clear search"
              onClick={clearSearch}
            >
              <X />
            </Button>
          </Hint>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}
