"use client";

import React, { useId } from "react";
import { Controller, get } from "react-hook-form";
import { Switch } from "@cloudvault/ui/components/switch";
import { Label } from "@cloudvault/ui/components/label";
import { cn } from "@/lib/utils";
import { useFormContext } from "./form";

interface SwitchFieldProps {
  name: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export default function SwitchField({
  name,
  label,
  description,
  className,
  disabled: parentDisabled = false,
}: SwitchFieldProps) {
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
  const isDisabled = !!(parentDisabled || disabled);
  const describedBy =
    [description && descriptionId, errorMessage && errorId]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <Label htmlFor={inputId}>{label}</Label>
          {description && (
            <p id={descriptionId} className="text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <Controller
          control={control}
          name={name}
          render={({ field }) => (
            <Switch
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
      </div>

      {errorMessage && (
        <p id={errorId} role="alert" className="text-xs text-destructive-text">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
