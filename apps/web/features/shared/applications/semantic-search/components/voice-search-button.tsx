"use client";

import DictationButton from "@/components/shared/dictation-button";
import { useFormContext } from "@/components/shared/form";
import { useSmartSearchFilters } from "../hooks/use-smart-search-filters";
import type { SmartSearchFormValues } from "../schemas/smart-search.schema";

export default function VoiceSearchButton() {
  const { setValue } = useFormContext<SmartSearchFormValues>();
  const { setQuery } = useSmartSearchFilters();

  return (
    <DictationButton
      onTranscript={(text) => {
        const query = text.replace(/[.!?。]+$/, "").slice(0, 500);
        setValue("query", query, { shouldDirty: true });
        setQuery(query);
      }}
    />
  );
}
