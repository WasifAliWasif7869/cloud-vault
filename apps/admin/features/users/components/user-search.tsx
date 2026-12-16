"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@cloudvault/ui/components/input-group";
import { SearchIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { useUsersFilters } from "../hooks/use-users-filters";
import { SEARCH_DEBOUNCE_MS } from "../lib/users";

export default function UserSearch() {
  const { filters, setFilters } = useUsersFilters();
  const [draft, setDraft] = useState<string | null>(null);
  const commitTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const value = draft ?? filters.q;

  const changeSearch = (next: string) => {
    setDraft(next);
    clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => {
      void setFilters({ q: next.trim() || null, page: null });
      setDraft(null);
    }, SEARCH_DEBOUNCE_MS);
  };

  const clearSearch = () => {
    clearTimeout(commitTimer.current);
    setDraft(null);
    void setFilters({ q: null, page: null });
  };

  return (
    <InputGroup className="w-full sm:w-72">
      <InputGroupAddon align="inline-start">
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        placeholder="Search by name or email"
        aria-label="Search users by name or email"
        value={value}
        onChange={(event) => changeSearch(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") clearSearch();
        }}
      />
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Clear search"
            onClick={clearSearch}
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
