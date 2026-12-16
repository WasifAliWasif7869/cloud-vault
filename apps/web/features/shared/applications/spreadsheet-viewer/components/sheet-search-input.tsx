"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@cloudvault/ui/components/input-group";
import { Search } from "lucide-react";
import { useSpreadsheetView } from "../lib/spreadsheet-view-context";

export default function SheetSearchInput() {
  const { search, setSearch } = useSpreadsheetView();

  return (
    <InputGroup className="h-auto w-56 shrink-0 ring-1 ring-border">
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        aria-label="Filter rows"
        className="h-auto text-xs text-foreground-strong placeholder:text-muted-foreground"
        placeholder="Filter rows"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setSearch("");
        }}
      />
    </InputGroup>
  );
}
