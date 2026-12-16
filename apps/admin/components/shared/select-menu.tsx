"use client";

import { Button, type ButtonProps } from "@cloudvault/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@cloudvault/ui/components/dropdown-menu";
import { ChevronDownIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
  disabled?: boolean;
}

const LABEL_CLASS =
  "px-2 pt-1.5 pb-1 text-[0.6875rem] font-semibold tracking-widest uppercase";
const ITEM_CLASS =
  "gap-2.5 px-2 py-1.5 transition-colors duration-(--duration-fast) ease-out-quad data-checked:text-primary-text data-checked:*:[svg]:text-primary-text [&>svg]:text-muted-foreground";

interface SelectMenuProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  options: readonly SelectOption<T>[];
  label?: string;
  prefix?: ReactNode;
  id?: string;
  disabled?: boolean;
  size?: ButtonProps["size"];
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export default function SelectMenu<T extends string>({
  value,
  onValueChange,
  options,
  label,
  prefix,
  id,
  disabled,
  size = "default",
  className,
  ...aria
}: SelectMenuProps<T>) {
  const active = options.find((option) => option.value === value);

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            size={size}
            disabled={disabled}
            className={cn(
              "justify-between gap-2 bg-input/30 font-normal data-popup-open:bg-secondary",
              className,
            )}
            {...aria}
          />
        }
      >
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          {prefix && <span className="text-muted-foreground">{prefix}</span>}
          <span className="truncate">{active?.label ?? "Select"}</span>
        </span>
        <ChevronDownIcon className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48 p-1.5">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => onValueChange(next as T)}
        >
          {label && (
            <DropdownMenuLabel className={LABEL_CLASS}>{label}</DropdownMenuLabel>
          )}
          {options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              closeOnClick
              className={ITEM_CLASS}
            >
              <span className="flex flex-col">
                <span>{option.label}</span>
                {option.hint && (
                  <span className="text-xs text-muted-foreground">
                    {option.hint}
                  </span>
                )}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
