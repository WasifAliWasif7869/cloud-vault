"use client";

import { ArrowRight, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toNavigableUrl } from "../../lib/browser";
import { openUrl } from "../../lib/rbi-session";

export default function NewTabSearch() {
  const [value, setValue] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const url = toNavigableUrl(value);
    if (!url) return;
    setValue("");
    void openUrl(url);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex h-12 items-center gap-3 rounded-full border border-white/10 bg-black/25 px-4 transition focus-within:border-ring focus-within:bg-black/35">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input
          autoFocus
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search the web or enter an address"
          aria-label="Search or enter an address"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label="Go"
          disabled={!value.trim()}
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 text-foreground-strong transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowRight className="size-3.5" />
        </button>
      </div>
    </form>
  );
}
