"use client";

import React, { useId, useState } from "react";
import { type RegisterOptions } from "react-hook-form";
import { cva, type VariantProps } from "class-variance-authority";
import { Eye, EyeOff } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useFormContext } from "./form";

const inputWithIconVariants = cva("", {
  variants: {
    size: {
      default: "",
      lg: "h-11",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const inputWithIconControlVariants = cva("", {
  variants: {
    size: {
      default: "",
      lg: "h-full px-3",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

interface InputWithIconProps extends VariantProps<
  typeof inputWithIconVariants
> {
  name: string;
  icon: React.ReactNode;
  placeholder?: string;
  type?: HTMLInputElement["type"];
  rules?: RegisterOptions;
  className?: string;
  disabled?: boolean;
  label?: React.ReactNode;
  description?: React.ReactNode;
  autoComplete?: string;
  autoFocus?: boolean;
  required?: boolean;
}

export default function InputWithIcon({
  name,
  icon,
  placeholder,
  type = "text",
  rules,
  className,
  disabled: parentDisabled = false,
  label,
  description,
  autoComplete,
  autoFocus,
  required = false,
  size,
}: InputWithIconProps) {
  const [showPassword, setShowPassword] = useState(false);
  const {
    disabled,
    register,
    formState: { errors },
  } = useFormContext();

  const inputId = useId();
  const errorId = `${inputId}-error`;
  const descriptionId = `${inputId}-description`;
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;
  const error = errors[name];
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
      <InputGroup
        className={cn(inputWithIconVariants({ size }), className)}
        aria-invalid={!!error || undefined}
      >
        <InputGroupAddon align="inline-start">
          <InputGroupText>{icon}</InputGroupText>
        </InputGroupAddon>

        <InputGroupInput
          id={inputId}
          className={inputWithIconControlVariants({ size })}
          {...register(name, rules)}
          type={resolvedType}
          placeholder={placeholder}
          disabled={!!isDisabled}
          required={required}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
        />

        {isPassword && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="button"
              size="icon-sm"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isDisabled}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>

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

export { inputWithIconVariants };
