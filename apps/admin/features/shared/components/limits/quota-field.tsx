"use client";

import { Input } from "@cloudvault/ui/components/input";
import { Label } from "@cloudvault/ui/components/label";
import { Switch } from "@cloudvault/ui/components/switch";
import { useId, type ReactNode } from "react";
import { Controller, get, useWatch } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";

export default function QuotaField({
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
  const unlimited = useWatch({ control, name: `${name}.unlimited` });
  const inputId = useId();
  const switchId = `${inputId}-unlimited`;
  const errorId = `${inputId}-error`;
  const descriptionId = `${inputId}-description`;
  const errorMessage = (get(errors, `${name}.amount`) ?? get(errors, name))
    ?.message as string | undefined;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={inputId}>{label}</Label>
        <div className="flex items-center gap-1.5">
          <Controller
            control={control}
            name={`${name}.unlimited`}
            render={({ field }) => (
              <Switch
                id={switchId}
                size="sm"
                checked={!!field.value}
                onCheckedChange={field.onChange}
                disabled={disabled}
              />
            )}
          />
          <Label
            htmlFor={switchId}
            className="text-xs font-normal text-muted-foreground"
          >
            Unlimited
          </Label>
        </div>
      </div>
      {unlimited ? (
        <Input key="unlimited" id={inputId} value="Unlimited" readOnly disabled />
      ) : (
        <Input
          key="amount"
          id={inputId}
          inputMode="numeric"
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
      )}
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
