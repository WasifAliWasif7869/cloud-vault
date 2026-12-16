"use client";

import React, { useId } from "react";
import { Controller } from "react-hook-form";
import { Checkbox } from "@cloudvault/ui/components/checkbox";
import { Label } from "@cloudvault/ui/components/label";
import { cn } from "@/lib/utils";
import { useFormContext } from "./form";

interface CheckboxFieldProps {
  name: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export default function CheckboxField({
  name,
  label,
  description,
  className,
  disabled: parentDisabled = false,
}: CheckboxFieldProps) {
  const {
    control,
    disabled,
    formState: { errors },
  } = useFormContext();

  const inputId = useId();
  const errorId = `${inputId}-error`;
  const descriptionId = `${inputId}-description`;
  const error = errors[name];
  const errorMessage = error?.message as string | undefined;
  const isDisabled = !!(parentDisabled || disabled);
  const describedBy =
    [description && descriptionId, errorMessage && errorId]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-start gap-3">
        <Controller
          control={control}
          name={name}
          render={({ field }) => (
            <Checkbox
              id={inputId}
              checked={!!field.value}
              onCheckedChange={field.onChange}
              onBlur={field.onBlur}
              disabled={isDisabled}
              aria-invalid={!!error || undefined}
              aria-describedby={describedBy}
              className="mt-0.5"
            />
          )}
        />

        <div className="flex flex-col gap-1">
          <Label htmlFor={inputId} className="font-normal">
            {label}
          </Label>
          {description && (
            <p id={descriptionId} className="text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      {errorMessage && (
        <p id={errorId} role="alert" className="text-xs text-destructive-text">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
