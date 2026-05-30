"use client";

import React, { useId, useState } from "react";
import { type RegisterOptions } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { useFormContext } from "./form";

interface InputWithIconProps {
  name: string;
  icon: React.ReactNode;
  placeholder?: string;
  type?: HTMLInputElement["type"];
  rules?: RegisterOptions;
  className?: string;
  disabled?: boolean;
  label?: React.ReactNode;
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
  required = false,
}: InputWithIconProps) {
  const [showPassword, setShowPassword] = useState(false);
  const {
    disabled,
    register,
    formState: { errors },
  } = useFormContext();

  const inputId = useId();
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;
  const error = errors[name];
  const errorMessage = error?.message as string | undefined;
  const isDisabled = !!(parentDisabled || disabled);
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <Label htmlFor={inputId}>
          {label}
          {required && (
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
          )}
        </Label>
      )}
      <InputGroup className={className} aria-invalid={!!error || undefined}>
        <InputGroupAddon align="inline-start">
          <InputGroupText>{icon}</InputGroupText>
        </InputGroupAddon>

        <InputGroupInput
          id={inputId}
          {...register(name, rules)}
          type={resolvedType}
          placeholder={placeholder}
          disabled={!!isDisabled}
          required={required}
          aria-invalid={!!error || undefined}
        />

        {isPassword && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={isDisabled}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>

      {errorMessage && (
        <p className="text-xs text-destructive">{errorMessage}</p>
      )}
    </div>
  );
}
