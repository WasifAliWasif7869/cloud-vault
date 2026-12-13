"use client";

import SearchForm from "./components/search-form";
import SearchResults from "./components/search-results";

export default function SemanticSearch() {
  return (
    <div className="flex min-h-0 grow flex-col bg-background">
      <div className="border-b border-border px-4 py-3">
        <div className="mx-auto max-w-3xl">
          <SearchForm />
        </div>
      </div>
      <div className="flex grow flex-col overflow-y-auto px-4 py-4">
        <div className="mx-auto flex w-full max-w-3xl grow flex-col">
          <SearchResults />
        </div>
      </div>
    </div>
  );
}
