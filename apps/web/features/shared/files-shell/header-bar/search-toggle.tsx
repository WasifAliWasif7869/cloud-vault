"use client";

import { Button } from "@/components/ui/button";
import Hint from "@/components/shared/hint";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { FILE_HOTKEYS } from "@/features/my-files/lib/file-hotkeys";
import { debounce } from "@/lib/helpers";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { Search, X } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";
import { useRef, useState } from "react";

export default function SearchToggle() {
  const [open, setOpen] = useState(false);
  const [search, setSearchQuery] = useQueryState(
    "search",
    parseAsString.withDefault(""),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const isFilesFocused = useWindowsStore(
    (state) => state.focusedId === "files",
  );
  const setSearch = debounce((value: string) => {
    setSearchQuery(value);
  }, 300);

  const isOpen = open || !!search;

  const expand = () => {
    setOpen(true);
    inputRef.current?.focus();
  };

  useHotkeys(
    FILE_HOTKEYS.search.map((hotkey) => ({
      hotkey,
      callback: expand,
    })),
    { enabled: isFilesFocused },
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
        defaultValue={search}
        onChange={(e) => setSearch(e.target.value)}
        onBlur={() => {
          if (!search) setOpen(false);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          setSearchQuery("");
          setOpen(false);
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
              onClick={() => {
                setSearchQuery("");
                setOpen(false);
              }}
            >
              <X />
            </Button>
          </Hint>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}
