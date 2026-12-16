"use client";

import EmptyState from "@/components/shared/empty-state";
import { Button } from "@cloudvault/ui/components/button";
import { SparklesIcon } from "lucide-react";
import { useSmartSearchFilters } from "../hooks/use-smart-search-filters";
import { EXAMPLE_QUERIES } from "../lib/smart-search";

export default function SearchIntro() {
  const { setQuery } = useSmartSearchFilters();

  return (
    <EmptyState
      icon={<SparklesIcon />}
      tone="brand"
      title="Search everything by meaning"
      description="Describe what's in a file instead of remembering its name. Smart search looks through document text, what's said in videos and audio, and what appears in images and video scenes, across all your folders."
      className="max-w-md py-10"
    >
      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {EXAMPLE_QUERIES.map((example) => (
          <Button
            key={example}
            size="xs"
            variant="outline"
            onClick={() => setQuery(example)}
          >
            {example}
          </Button>
        ))}
      </div>
    </EmptyState>
  );
}
