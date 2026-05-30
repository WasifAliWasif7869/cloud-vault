"use client";

import React, { useState } from "react";
import { type RegisterOptions } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { useFormContext } from "./form";

interface InputWithIconProps {
  name: string;
  icon: React.ReactNode;
  placeholder?: string;
  type?: HTMLInputElement["type"];
  rules?: RegisterOptions;
  className?: string;
  disabled?: boolean;
}

export default function InputWithIcon({
  name,
  icon,
  placeholder,
  type = "text",
  rules,
  className,
  disabled: parentDisabled = false,
}: InputWithIconProps) {
  const [showPassword, setShowPassword] = useState(false);
  const {
    disabled,
    register,
    formState: { errors },
  } = useFormContext();

  const isPassword = type === "password";
  const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;
  const error = errors[name];
  const errorMessage = error?.message as string | undefined;
  const isDisabled = parentDisabled || disabled;
  return (
    <div className="flex flex-col gap-1">
      <InputGroup className={className} aria-invalid={!!error || undefined}>
        <InputGroupAddon align="inline-start">
          <InputGroupText>{icon}</InputGroupText>
        </InputGroupAddon>

        <InputGroupInput
          {...register(name, rules)}
          type={resolvedType}
          placeholder={placeholder}
          disabled={isDisabled}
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
