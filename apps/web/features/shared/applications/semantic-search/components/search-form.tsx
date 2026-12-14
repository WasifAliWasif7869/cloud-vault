"use client";

import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import InputWithIcon from "@/components/shared/input-with-icon";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { SparklesIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import ClearSearchButton from "./clear-search-button";
import VoiceSearchButton from "./voice-search-button";
import { useSmartSearch } from "../hooks/use-smart-search";
import { useSmartSearchFilters } from "../hooks/use-smart-search-filters";
import {
  smartSearchSchema,
  type SmartSearchFormValues,
} from "../schemas/smart-search.schema";

export default function SearchForm() {
  const { query, setQuery } = useSmartSearchFilters();
  const { isFetching } = useSmartSearch();
  const form = useForm<SmartSearchFormValues>({
    resolver: standardSchemaResolver(smartSearchSchema),
    values: { query },
  });

  const onSubmit = ({ query: next }: SmartSearchFormValues) => setQuery(next);

  return (
    <FormProvider
      form={form}
      isPending={isFetching}
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex items-start gap-2"
    >
      <div className="grow">
        <InputWithIcon
          name="query"
          size="lg"
          icon={<SparklesIcon className="text-primary-text" />}
          label="Smart search"
          hideLabel
          placeholder="Describe what you're looking for, e.g. a dog on the beach"
          autoComplete="off"
          autoFocus
        >
          <ClearSearchButton />
          <VoiceSearchButton />
        </InputWithIcon>
      </div>
      <FormButton type="submit" size="lg" className="h-11 shrink-0 px-5">
        Search
      </FormButton>
    </FormProvider>
  );
}
