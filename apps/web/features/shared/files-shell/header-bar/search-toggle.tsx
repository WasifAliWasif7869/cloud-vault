"use client";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { debounce } from "@/lib/helpers";
import { useHotkey } from "@tanstack/react-hotkeys";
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
  const setSearch = debounce((value: string) => {
    setSearchQuery(value);
  }, 300);

  useHotkey("Mod+F", (e) => {
    e.preventDefault();
    setOpen(true);
    inputRef.current?.focus();
  });

  if (!open && !search) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Search files"
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
      >
        <Search />
      </Button>
    );
  }

  return (
    <InputGroup className="shrink-0 w-48 h-auto ring-1 ring-border">
      <InputGroupInput
        ref={inputRef}
        className="text-xs h-auto text-foreground-strong placeholder:text-muted-foreground"
        placeholder="Search Files"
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
      <InputGroupAddon align="inline-end">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Clear search"
          onClick={() => {
            setSearchQuery("");
            setOpen(false);
          }}
        >
          <X />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}
