"use client";

import { useFormContext } from "@/components/shared/form";
import { InputGroupButton } from "@cloudvault/ui/components/input-group";
import { XIcon } from "lucide-react";
import { useWatch } from "react-hook-form";
import { useSmartSearchFilters } from "../hooks/use-smart-search-filters";
import type { SmartSearchFormValues } from "../schemas/smart-search.schema";

export default function ClearSearchButton() {
  const { control, reset, setFocus } = useFormContext<SmartSearchFormValues>();
  const value = useWatch({ control, name: "query" });
  const { setQuery } = useSmartSearchFilters();

  if (!value) return null;

  return (
    <InputGroupButton
      size="icon-sm"
      aria-label="Clear search"
      onClick={() => {
        reset({ query: "" });
        setQuery("");
        setFocus("query");
      }}
    >
      <XIcon />
    </InputGroupButton>
  );
}
