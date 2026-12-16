"use client";

import { Input } from "@cloudvault/ui/components/input";
import { Label } from "@cloudvault/ui/components/label";
import { useId, type ReactNode } from "react";
import { Controller, get } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import SelectMenu from "@/components/shared/select-menu";
import { BYTE_UNIT_OPTIONS } from "../../lib/bytes";

export default function BytesField({
  name,
  label,
  placeholder,
  description,
}: {
  name: string;
  label: ReactNode;
  placeholder?: string;
  description?: ReactNode;
}) {
  const {
    control,
    register,
    disabled,
    formState: { errors },
  } = useFormContext();
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const descriptionId = `${inputId}-description`;
  const errorMessage = (get(errors, `${name}.amount`) ?? get(errors, name))
    ?.message as string | undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="flex gap-2">
        <Input
          id={inputId}
          inputMode="decimal"
          autoComplete="off"
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={!!errorMessage || undefined}
          aria-describedby={
            [description && descriptionId, errorMessage && errorId]
              .filter(Boolean)
              .join(" ") || undefined
          }
          {...register(`${name}.amount`)}
        />
        <Controller
          control={control}
          name={`${name}.unit`}
          render={({ field }) => (
            <SelectMenu
              aria-label={`${typeof label === "string" ? label : "Size"} unit`}
              value={field.value}
              onValueChange={field.onChange}
              options={BYTE_UNIT_OPTIONS}
              disabled={disabled}
              className="w-20 shrink-0"
            />
          )}
        />
      </div>
      {description && (
        <p id={descriptionId} className="text-xs text-muted-foreground">
          {description}
        </p>
      )}
      {errorMessage && (
        <p id={errorId} role="alert" className="text-xs text-destructive-text">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
