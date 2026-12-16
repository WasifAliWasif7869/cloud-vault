"use client";

import React, { useId } from "react";
import { get, type RegisterOptions } from "react-hook-form";
import { cva, type VariantProps } from "class-variance-authority";
import { Input } from "@cloudvault/ui/components/input";
import { Label } from "@cloudvault/ui/components/label";
import { cn } from "@/lib/utils";
import { useFormContext } from "./form";

const inputFieldVariants = cva("", {
  variants: {
    size: {
      default: "",
      lg: "h-11 px-3",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const trimValue = (value: unknown) =>
  typeof value === "string" ? value.trim() : value;

interface InputFieldProps extends VariantProps<typeof inputFieldVariants> {
  name: string;
  placeholder?: string;
  type?: HTMLInputElement["type"];
  rules?: RegisterOptions;
  className?: string;
  disabled?: boolean;
  label?: React.ReactNode;
  description?: React.ReactNode;
  autoComplete?: string;
  required?: boolean;
}

export default function InputField({
  name,
  placeholder,
  type = "text",
  rules,
  className,
  disabled: parentDisabled = false,
  label,
  description,
  autoComplete,
  required = false,
  size,
}: InputFieldProps) {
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
      {label && (
        <Label htmlFor={inputId}>
          {label}
          {required && (
            <span aria-hidden="true" className="text-destructive-text">
              *
            </span>
          )}
        </Label>
      )}
      <Input
        id={inputId}
        className={cn(inputFieldVariants({ size }), className)}
        {...register(
          name,
          type === "password" ? rules : { setValueAs: trimValue, ...rules },
        )}
        type={type}
        placeholder={placeholder}
        disabled={isDisabled}
        required={required}
        autoComplete={autoComplete}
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

export { inputFieldVariants };
