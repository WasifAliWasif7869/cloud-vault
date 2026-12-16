"use client";

import React, { useId } from "react";
import { Controller, get } from "react-hook-form";
import { Label } from "@cloudvault/ui/components/label";
import { useFormContext } from "./form";
import SelectMenu, { type SelectOption } from "./select-menu";

interface SelectFieldProps {
  name: string;
  label: React.ReactNode;
  options: readonly SelectOption[];
  description?: React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export default function SelectField({
  name,
  label,
  options,
  description,
  disabled: parentDisabled = false,
  className,
}: SelectFieldProps) {
  const {
    control,
    disabled,
    formState: { errors },
  } = useFormContext();

  const inputId = useId();
  const errorId = `${inputId}-error`;
  const descriptionId = `${inputId}-description`;
  const error = get(errors, name);
  const errorMessage = error?.message as string | undefined;
  const describedBy =
    [description && descriptionId, errorMessage && errorId]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <SelectMenu
            id={inputId}
            value={field.value}
            onValueChange={field.onChange}
            options={options}
            disabled={!!(parentDisabled || disabled)}
            className={className}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy}
          />
        )}
      />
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
