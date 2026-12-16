"use client";

import React, { useId } from "react";
import { get, type RegisterOptions } from "react-hook-form";
import { Textarea } from "@cloudvault/ui/components/textarea";
import { Label } from "@cloudvault/ui/components/label";
import { useFormContext } from "./form";

interface TextareaFieldProps {
  name: string;
  label: React.ReactNode;
  placeholder?: string;
  rules?: RegisterOptions;
  className?: string;
  disabled?: boolean;
  description?: React.ReactNode;
  rows?: number;
  maxLength?: number;
  required?: boolean;
}

export default function TextareaField({
  name,
  label,
  placeholder,
  rules,
  className,
  disabled: parentDisabled = false,
  description,
  rows = 3,
  maxLength,
  required = false,
}: TextareaFieldProps) {
  const {
    disabled,
    register,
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
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive-text">
            *
          </span>
        )}
      </Label>
      <Textarea
        id={inputId}
        className={className}
        {...register(name, rules)}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        disabled={isDisabled}
        required={required}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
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
