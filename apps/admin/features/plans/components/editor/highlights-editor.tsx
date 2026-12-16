"use client";

import { Button } from "@cloudvault/ui/components/button";
import { PlusIcon, XIcon } from "lucide-react";
import { useFieldArray } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import InputField from "@/components/shared/input-field";
import { MAX_EXTRA_HIGHLIGHTS } from "../../lib/plans";
import type { PlanFormValues } from "../../schemas/plan.schema";

export default function HighlightsEditor() {
  const { control, disabled } = useFormContext<PlanFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "extraHighlights",
  });

  return (
    <div className="flex flex-col gap-3">
      {fields.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No extra highlights. The generated list covers storage, limits and
          features.
        </p>
      )}
      {fields.map((field, index) => (
        <div key={field.id} className="flex items-start gap-2">
          <div className="min-w-0 grow">
            <InputField
              name={`extraHighlights.${index}.text`}
              label={`Highlight ${index + 1}`}
              placeholder="For example: Priority email support"
              autoComplete="off"
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="mt-7"
            aria-label={`Remove highlight ${index + 1}`}
            disabled={disabled}
            onClick={() => remove(index)}
          >
            <XIcon />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={disabled || fields.length >= MAX_EXTRA_HIGHLIGHTS}
        onClick={() => append({ text: "" }, { shouldFocus: true })}
      >
        <PlusIcon />
        Add highlight
      </Button>
    </div>
  );
}
